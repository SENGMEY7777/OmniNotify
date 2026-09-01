const router = require("express").Router();
const isLogin = require("../../middlewares/auth");
const { requireRole } = require("../../middlewares/roleAuthorization");
const isUser = [isLogin, requireRole("user")];

const authController = require("../../controllers/user/authController");
const validate = require("../../middlewares/validator");
const { registerSchema, loginSchema } = require("../../validators/user/authValidator");

router.post("/register", validate(registerSchema), authController.register);
router.post("/login", validate(loginSchema), authController.login);
router.get("/me", ...isUser, authController.getMe);
router.delete("/logout", ...isUser, authController.logout);

router.get("/verify-email", authController.verifyEmail);
router.post("/resent-verification", authController.resentVerification);



module.exports = router;
