const router = require('express').Router();

const isLogin = require('../../middlewares/auth');
const { requireRole } = require('../../middlewares/roleAuthorization');
const controller = require('../../controllers/admin/auditLogController');
const validate = require('../../middlewares/validator');
const { pageQuerySchema } = require('../../validators/common');

router.get('/audit-logs', isLogin, requireRole('admin'), validate(pageQuerySchema, 'query'), controller.getAuditLogs);
router.get('/audit-logs/:id', isLogin, requireRole('admin'), controller.getAuditLogById);

module.exports = router;