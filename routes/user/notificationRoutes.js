const router = require("express").Router();
const isLogin = require("../../middlewares/auth");
const notificationController = require("../../controllers/user/notificationController");

router.get("/notifications", isLogin, notificationController.getNotifications);
router.patch("/notifications/:id/read", isLogin, notificationController.markAsRead);
router.delete("/notifications/:id", isLogin, notificationController.remove);
router.get("/preferences", isLogin, notificationController.preferences);
router.put("/preferences", isLogin, notificationController.preferences);

module.exports = router;
