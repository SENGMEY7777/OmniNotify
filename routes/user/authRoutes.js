const router = require("express").Router();
const isLogin = require("../../middlewares/auth");

const authController = require("../../controllers/user/authController");
const validate = require("../../middlewares/validator");
const { registerSchema } = require("../../validators/user/authValidator");

router.post("/register", validate(registerSchema), authController.register);
router.get("/verify-email", authController.verifyEmail);

module.exports = router;
