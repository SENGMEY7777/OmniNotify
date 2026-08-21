const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const jwtConfig = require("./jwt");
const authModel = require("../models/user/authModel");
const notificationModel = require("../models/user/notificationModel");

const setupSocked = (httpServer) => {
    const io = new Server(httpServer, {
        cors: {
            origin: process.env.FRONTEND_URL || 'http://localhost:5173',
            methods: ["GET", "POST"],
        },
    });

    io.use(async (socket, next) => {
        const token = socket.handshake.auth?.token || socket.handshake.query?.token;
        if (!token) return next(new Error("Authentication error"));

        try {
            const decoded = jwt.verify(token, jwtConfig.secret);
            const storedToken = await authModel.findToken(token);
            if (!storedToken) return next(new Error("Session expired"));
            socket.decoded = decoded;
            next();
        } catch (error) {
            next(new Error("Authentication error"));
        }
    });

    io.on("connection", async (socket) => {
        const user_id = socket.decoded.id;
        const roomName = `user-${user_id}`;

        socket.join(roomName);
        console.log(`User ${user_id} connected & joined ${roomName}`);

        // Login happens before the client can connect with the new JWT.
        // Replay the unread login alert after the socket joins the room.
        try {
            const pendingLogin = await notificationModel.getLatestUnreadLogin(user_id);
            if (pendingLogin) {
                socket.emit("new_notification", pendingLogin);
                socket.emit("notification", pendingLogin);
            }
        } catch (error) {
            console.error("Unable to load pending login notification:", error.message);
        }

        socket.on("disconnect", (reason) => {
            console.log(`User ${user_id} disconnected: ${reason}`);
        });
    });

    return io;
};

const userRoom = (userId) => `user-${userId}`;

const emitNotification = (io, userId, notification) => {
    if (io && userId) {
        io.to(userRoom(userId)).emit("new_notification", notification);
        // Backward-compatible event name for clients using the original listener.
        io.to(userRoom(userId)).emit("notification", notification);
    }
};

module.exports = setupSocked;
module.exports.userRoom = userRoom;
module.exports.emitNotification = emitNotification;
