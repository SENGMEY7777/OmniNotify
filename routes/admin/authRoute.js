const router = require("express").Router();
const isLogin = require("../../middlewares/auth");

const authController = require("../../controllers/admin/authController");
const validate = require("../../middlewares/validator");
const { userSchema } = require("../../validators/admin/authValidator");

router.post("/login", validate(userSchema), authController.login);
router.delete("/logout", isLogin, authController.logout);


module.exports = router;
