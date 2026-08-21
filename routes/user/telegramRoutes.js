const router = require("express").Router();
const isLogin = require("../../middlewares/auth");
const controller = require("../../controllers/user/telegramController");

router.post("/link", isLogin, controller.createLink);

module.exports = router;
