const router = require("express").Router();
const isLogin = require("../../middlewares/auth");
const { requireRole } = require("../../middlewares/roleAuthorization");

const authController = require("../../controllers/user/authController");
const validate = require("../../middlewares/validator");
const { registerSchema, loginSchema, verificationQuerySchema, resendVerificationSchema, verifyOtpSchema, resetPasswordSchema } = require("../../validators/user/authValidator");
const { loginRateLimiter, registrationRateLimiter, recoveryRateLimiter } = require("../../middlewares/rateLimiters");

// User authentication routes
router.post("/register", registrationRateLimiter, validate(registerSchema), authController.register);
router.post("/login", loginRateLimiter, validate(loginSchema), authController.login);
router.get("/me", isLogin, requireRole("user"), authController.getMe);
router.delete("/logout", isLogin, requireRole("user"), authController.logout);

//email verification
router.get("/verify-email", validate(verificationQuerySchema, "query"), authController.verifyEmail);
router.post("/resent-verification", recoveryRateLimiter, validate(resendVerificationSchema), authController.resentVerification);

//reset password
router.post("/sent-opt", recoveryRateLimiter, validate(resendVerificationSchema), authController.sentOtp);
router.post("/verify-opt", recoveryRateLimiter, validate(verifyOtpSchema), authController.verifyOtp);
router.post("/reset-password", recoveryRateLimiter, validate(resetPasswordSchema), authController.resetPassword);


module.exports = router;
