const router = require("express").Router();
const isLogin = require("../../middlewares/auth");

const authController = require("../../controllers/admin/authController");

router.post("/login", authController.login);
router.post("/logout", isLogin, authController.logout);


module.exports = router;
