const nodemailer = require("nodemailer");

const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE || "true") === "true",
    auth: {
        user: process.env.MAIL_USER || process.env.EMAIL,
        pass: process.env.MAIL_PASSWORD || process.env.EMAIL_PASSWORD || process.env.PASSWORD,
    },
});

module.exports = transport;
