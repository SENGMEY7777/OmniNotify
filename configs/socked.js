const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const jwtConfig = require("./jwt");
const authModel = require("../models/user/authModel");
const notificationModel = require("../models/user/notificationModel");
const deviceModel = require("../models/user/deviceModel");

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
        const deviceId = String(socket.handshake.auth?.device_id || socket.handshake.query?.device_id || '').trim();
        const deviceType = String(socket.handshake.auth?.device_type || socket.handshake.query?.device_type || 'Unknown device').trim();
        const roomName = `user-${user_id}`;

        socket.join(roomName);
        console.log(`User ${user_id} connected & joined ${roomName}`);

        if (deviceId) {
            try {
                await deviceModel.upsert({ deviceId, userId: user_id, socketId: socket.id, deviceType });
            } catch (error) {
                console.error('Unable to register user device:', error.message);
            }
        }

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
            deviceModel.markInactiveBySocket(socket.id).catch((error) => {
                console.error('Unable to mark user device inactive:', error.message);
            });
            console.log(`User ${user_id} disconnected: ${reason}`);
        });
    });

    return io;
};

const userRoom = (userId) => `user-${userId}`;

const emitNotification = (io, userId, notification) => {
    if (!io) return;
    // Deliver the notification only to the intended user's dashboard.
    io.to(userRoom(userId)).emit("notification", notification);
};

module.exports = setupSocked;
module.exports.userRoom = userRoom;
module.exports.emitNotification = emitNotification;
