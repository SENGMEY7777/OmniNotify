const router = require("express").Router();
const isLogin = require("../../middlewares/auth");
const { requireRole } = require("../../middlewares/roleAuthorization");
const controller = require("../../controllers/user/telegramController");
const isUser = [isLogin, requireRole("user")];

router.post("/link", ...isUser, controller.createLink);

module.exports = router;
