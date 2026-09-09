const router = require('express').Router();
const isLogin = require('../../middlewares/auth');
const { requireRole } = require('../../middlewares/roleAuthorization');
const controller = require('../../controllers/user/deviceController');

router.get('/devices', isLogin, requireRole('user'), controller.list);
router.delete('/devices/:deviceId', isLogin, requireRole('user'), controller.revoke);

module.exports = router;
