const router = require("express").Router();
const isLogin = require("../../middlewares/auth");

const authController = require("../../controllers/user/authController");
const validate = require("../../middlewares/validator");
const { registerSchema, loginSchema } = require("../../validators/user/authValidator");

router.post("/register", validate(registerSchema), authController.register);
router.post("/login", validate(loginSchema), authController.login);
router.get("/getAll", isLogin, authController.getAllUser);
router.get("/me", isLogin, authController.getMe);
router.delete("/logout", isLogin, authController.logout);

router.get("/verify-email", authController.verifyEmail);
router.post("/resent-verification", authController.resentVerification);



module.exports = router;
