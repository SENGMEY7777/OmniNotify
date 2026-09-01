const router = require("express").Router();
const isLogin = require("../../middlewares/auth");
const { requireRole } = require("../../middlewares/roleAuthorization");
const controller = require("../../controllers/user/telegramController");

router.post("/link", isLogin, requireRole("user"), controller.createLink);

module.exports = router;
