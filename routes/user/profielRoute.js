const router = require("express").Router();
const isLogin = require("../../middlewares/auth");
const { requireRole } = require("../../middlewares/roleAuthorization");
const validate = require("../../middlewares/validator");
const { updateProfileSchema } = require("../../validators/user/profileValidator");

const profileController = require("../../controllers/user/profileCotroller");

router.put("/update", isLogin, requireRole("user"), validate(updateProfileSchema), profileController.updateProfile);

module.exports = router;
