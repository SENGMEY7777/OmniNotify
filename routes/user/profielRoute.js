const router = require("express").Router();
const multer = require("multer");
const isLogin = require("../../middlewares/auth");
const { requireRole } = require("../../middlewares/roleAuthorization");
const validate = require("../../middlewares/validator");
const { updateProfileSchema, avatarSchema } = require("../../validators/user/profileValidator");

const profileController = require("../../controllers/user/profileCotroller");

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, callback) => {
        if (file.mimetype.startsWith("image/")) return callback(null, true);
        return callback(new Error("Avatar must be an image file"));
    },
});

router.put("/update", isLogin, requireRole("user"), validate(updateProfileSchema), profileController.updateProfile);
router.put('/update-avatar', isLogin, requireRole("user"), upload.single("avatar"), validate(avatarSchema), profileController.updateAvatar);
router.delete('/delete-avatar', isLogin, requireRole("user"), validate(avatarSchema), profileController.deleteAvatar);

module.exports = router;
