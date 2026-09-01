const router = require("express").Router();
const isLogin = require("../../middlewares/auth");
const { requireRole } = require("../../middlewares/roleAuthorization");
const validate = require("../../middlewares/validator");
const notificationSchema = require("../../validators/admin/notificationValidator");
const notificationUpdateSchema = require("../../validators/admin/notificationUpdateValidator");
const { idParamsSchema } = require("../../validators/common");

const notification = require("../../controllers/admin/notificationController");

const isAdmin = [isLogin, requireRole("admin")];
router.post("/", ...isAdmin, validate(notificationSchema), notification.createNotification);
router.put("/:id", ...isAdmin, validate(idParamsSchema, "params"), validate(notificationUpdateSchema), notification.updateNotification);
router.get("/", ...isAdmin, notification.getAllNotification);

router.get("/stats", ...isAdmin, notification.getState);

// Notification log
router.get("/getLog", ...isAdmin, notification.getAllDeliveryLogs);
router.get("/:id", ...isAdmin, validate(idParamsSchema, "params"), notification.getNotificationById);

module.exports = router;
