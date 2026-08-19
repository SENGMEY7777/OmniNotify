const router = require("express").Router();
const isLogin = require("../../middlewares/auth");
const validate = require("../../middlewares/validator");
const { eventSchema } = require("../../validators/admin/templateValidator");

const templateController = require("../../controllers/admin/templateControler");

router.post("/create", isLogin, validate(eventSchema), templateController.createTemplate);
router.get("/getAll", isLogin, templateController.getAllTemplate);
router.put("/:id", isLogin, validate(eventSchema), templateController.updateTemplate);
router.get("/:id", isLogin, templateController.getTemplateById);

module.exports = router;
