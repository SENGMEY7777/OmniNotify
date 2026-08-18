const router = require("express").Router();
const isLogin = require("../middlewares/auth");

const authController = require("../controllers/admin/authController");

router.post("/login", authController.login);
router.delete("/logout", isLogin, authController.logout);

module.exports = router;
