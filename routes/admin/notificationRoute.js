const router = require("express").Router();
const isLogin = require("../../middlewares/auth");

const notification = require("../../controllers/admin/notificationController");

router.get("/", isLogin, notification.getAllNotification);
router.get("/getLog", isLogin, notification.getAllDeliveryLogs);

module.exports = router;
