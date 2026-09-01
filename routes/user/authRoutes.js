const router = require("express").Router();
const isLogin = require("../../middlewares/auth");
const { requireRole } = require("../../middlewares/roleAuthorization");

const authController = require("../../controllers/user/authController");
const validate = require("../../middlewares/validator");
const { registerSchema, loginSchema, verificationQuerySchema, resendVerificationSchema } = require("../../validators/user/authValidator");

router.post("/register", validate(registerSchema), authController.register);
router.post("/login", validate(loginSchema), authController.login);
router.get("/me", isLogin, requireRole("user"), authController.getMe);
router.delete("/logout", isLogin, requireRole("user"), authController.logout);

router.get("/verify-email", validate(verificationQuerySchema, "query"), authController.verifyEmail);
router.post("/resent-verification", validate(resendVerificationSchema), authController.resentVerification);



module.exports = router;
