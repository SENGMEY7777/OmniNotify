const router = require("express").Router();
const isLogin = require("../../middlewares/auth");
const { requireRole } = require("../../middlewares/roleAuthorization");
const validate = require("../../middlewares/validator");
const { eventSchema } = require("../../validators/admin/templateValidator");
const Joi = require("joi");
const { idParamsSchema } = require("../../validators/common");

const templateController = require("../../controllers/admin/templateControler");

const isAdmin = [isLogin, requireRole("admin")];
router.post("/create", ...isAdmin, validate(eventSchema), templateController.createTemplate);
router.get("/getAll", ...isAdmin, templateController.getAllTemplate);
router.put("/:id", ...isAdmin, validate(idParamsSchema, "params"), validate(Joi.object({ is_active: Joi.number().integer().valid(0, 1).required() }).unknown(false)), templateController.updateTemplate);
router.get("/:id", ...isAdmin, validate(idParamsSchema, "params"), templateController.getTemplateById);

module.exports = router;
