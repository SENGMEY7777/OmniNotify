const router = require("express").Router();
const isLogin = require("../../middlewares/auth");
const { requireRole } = require("../../middlewares/roleAuthorization");

const authController = require("../../controllers/admin/authController");
const userAuthController = require("../../controllers/user/authController");
const validate = require("../../middlewares/validator");
const { userSchema } = require("../../validators/admin/authValidator");
const { loginRateLimiter } = require("../../middlewares/rateLimiters");

router.post("/login", loginRateLimiter, validate(userSchema), authController.login);
router.get("/getAll", isLogin, requireRole("admin"), userAuthController.getAllUser);
router.delete("/logout", isLogin, requireRole("admin"), authController.logout);


module.exports = router;
