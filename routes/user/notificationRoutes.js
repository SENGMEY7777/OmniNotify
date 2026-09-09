const router = require("express").Router();
const isLogin = require("../../middlewares/auth");
const { requireRole } = require("../../middlewares/roleAuthorization");
const notificationController = require("../../controllers/user/notificationController");
const validate = require("../../middlewares/validator");
const { pageQuerySchema, idParamsSchema } = require("../../validators/common");
const { preferencesSchema } = require("../../validators/userNotificationValidator");

router.get("/notifications", isLogin, requireRole("user"), validate(pageQuerySchema, "query"), notificationController.getNotifications);
router.post("/notifications/simulate", isLogin, requireRole("admin"), notificationController.simulate);
router.patch("/notifications/:id/read", isLogin, requireRole("user"), validate(idParamsSchema, "params"), notificationController.markAsRead);
router.delete("/notifications/:id", isLogin, requireRole("user"), validate(idParamsSchema, "params"), notificationController.remove);
router.get("/preferences", isLogin, requireRole("user"), notificationController.preferences);
router.put("/preferences", isLogin, requireRole("user"), validate(preferencesSchema), notificationController.preferences);

module.exports = router;
