const router = require("express").Router();
const isLogin = require("../../middlewares/auth");
const { requireRole } = require("../../middlewares/roleAuthorization");
const validate = require("../../middlewares/validator");
const notificationSchema = require("../../validators/admin/notificationValidator");
const notificationUpdateSchema = require("../../validators/admin/notificationUpdateValidator");
const {
    idParamsSchema,
    notificationQuerySchema,
    deliveryLogQuerySchema,
    dashboardQuerySchema,
} = require("../../validators/common");

const notification = require("../../controllers/admin/notificationController");

const isAdmin = [isLogin, requireRole("admin")];
router.post("/", ...isAdmin, validate(notificationSchema), notification.createNotification);
router.put("/:id", ...isAdmin, validate(idParamsSchema, "params"), validate(notificationUpdateSchema), notification.updateNotification);
router.delete("/:id", ...isAdmin, validate(idParamsSchema, "params"), notification.removeNotification);
router.post("/:id/cancel", ...isAdmin, validate(idParamsSchema, "params"), notification.cancelNotification);
router.get("/", ...isAdmin, validate(notificationQuerySchema, "query"), notification.getAllNotification);

router.get("/stats", ...isAdmin, notification.getState);
router.get("/dashboard", ...isAdmin, validate(dashboardQuerySchema, "query"), notification.getDashboardStats);

// Notification log
router.get("/getLog", ...isAdmin, validate(deliveryLogQuerySchema, "query"), notification.getAllDeliveryLogs);
router.get("/:id", ...isAdmin, validate(idParamsSchema, "params"), notification.getNotificationById);

module.exports = router;
