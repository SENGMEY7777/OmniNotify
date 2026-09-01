const router = require("express").Router();
const isLogin = require("../../middlewares/auth");
const { requireRole } = require("../../middlewares/roleAuthorization");

const authController = require("../../controllers/user/authController");
const validate = require("../../middlewares/validator");
const { registerSchema, loginSchema, verificationQuerySchema, resendVerificationSchema, verifyOtpSchema, resetPasswordSchema } = require("../../validators/user/authValidator");

// User authentication routes
router.post("/register", validate(registerSchema), authController.register);
router.post("/login", validate(loginSchema), authController.login);
router.get("/me", isLogin, requireRole("user"), authController.getMe);
router.delete("/logout", isLogin, requireRole("user"), authController.logout);

//email verification
router.get("/verify-email", validate(verificationQuerySchema, "query"), authController.verifyEmail);
router.post("/resent-verification", validate(resendVerificationSchema), authController.resentVerification);

//reset password
router.post("/sent-opt", validate(resendVerificationSchema), authController.sentOtp);
router.post("/verify-opt", validate(verifyOtpSchema), authController.verifyOtp);
router.post("/reset-password", validate(resetPasswordSchema), authController.resetPassword);


module.exports = router;
