const router = require("express").Router();
const isLogin = require("../../middlewares/auth");
const { requireRole } = require("../../middlewares/roleAuthorization");
const validate = require("../../middlewares/validator");
const { eventSchema } = require("../../validators/admin/templateValidator");

const templateController = require("../../controllers/admin/templateControler");

const isAdmin = [isLogin, requireRole("admin")];
router.post("/create", ...isAdmin, validate(eventSchema), templateController.createTemplate);
router.get("/getAll", ...isAdmin, templateController.getAllTemplate);
router.put("/:id", ...isAdmin, validate(eventSchema), templateController.updateTemplate);
router.get("/:id", ...isAdmin, templateController.getTemplateById);

module.exports = router;
