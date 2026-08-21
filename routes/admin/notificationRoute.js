const router = require("express").Router();
const isLogin = require("../../middlewares/auth");

const notification = require("../../controllers/admin/notificationController");

router.post("/", isLogin, notification.createNotification);
router.put("/:id", isLogin, notification.updateNotification);
router.get("/", isLogin, notification.getAllNotification);

router.get("/stats", isLogin, notification.getState);

// Notification log
router.get("/getLog", isLogin, notification.getAllDeliveryLogs);
router.get("/:id", isLogin, notification.getNotificationById);

module.exports = router;
