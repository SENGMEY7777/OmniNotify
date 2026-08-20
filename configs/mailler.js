const transport = require("nodemailer").createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    service: "gmail",
    requireTLS: true,
    family: 4,
    auth: {
        user: process.env.EMAIL,
        pass: process.env.PASSWORD,
    },
});
module.exports = transport;