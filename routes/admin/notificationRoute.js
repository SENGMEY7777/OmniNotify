const router = require("express").Router();
const isLogin = require("../../middlewares/auth");

const notification = require("../../controllers/admin/notificationController");

router.get("/getAll", isLogin, notification.getAllNotification);

module.exports = router;
