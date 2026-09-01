const router = require("express").Router();
const multer = require("multer");
const isLogin = require("../../middlewares/auth");
const { requireRole } = require("../../middlewares/roleAuthorization");
const validate = require("../../middlewares/validator");
const { updateProfileSchema, avatarSchema } = require("../../validators/user/profileValidator");
const controller = require("../../controllers/admin/profileCotroller");

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, callback) => {
        if (file.mimetype.startsWith("image/")) return callback(null, true);
        return callback(new Error("Avatar must be an image file"));
    },
});

router.get("/", isLogin, requireRole("admin"), controller.getProfile);
router.put("/update-profile", isLogin, requireRole("admin"), validate(updateProfileSchema), controller.updateProfile);
router.put("/update-avatar", isLogin, requireRole("admin"), upload.single("avatar"), validate(avatarSchema), controller.updateAvatar);
router.delete("/delete-avatar", isLogin, requireRole("admin"), controller.deleteAvatar);

module.exports = router;
