const router = require("express").Router();
const isLogin = require("../../middlewares/auth");
const { requireRole } = require("../../middlewares/roleAuthorization");
const notificationController = require("../../controllers/user/notificationController");
const isUser = [isLogin, requireRole("user")];

router.get("/notifications", ...isUser, notificationController.getNotifications);
router.patch("/notifications/:id/read", ...isUser, notificationController.markAsRead);
router.delete("/notifications/:id", ...isUser, notificationController.remove);
router.get("/preferences", ...isUser, notificationController.preferences);
router.put("/preferences", ...isUser, notificationController.preferences);

module.exports = router;
