const router = require('express').Router();

const isLogin = require('../../middlewares/auth');
const { requireRole } = require('../../middlewares/roleAuthorization');
const controller = require('../../controllers/admin/auditLogController');
const validate = require('../../middlewares/validator');
const { auditQuerySchema, idParamsSchema } = require('../../validators/common');

router.get('/audit-logs', isLogin, requireRole('admin'), validate(auditQuerySchema, 'query'), controller.getAuditLogs);
router.get('/audit-logs/stats', isLogin, requireRole('admin'), controller.getAuditLogStats);
router.get('/audit-logs/:id', isLogin, requireRole('admin'), validate(idParamsSchema, 'params'), controller.getAuditLogById);

module.exports = router;
