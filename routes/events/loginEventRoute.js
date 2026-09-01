const router = require("express").Router();
const { auhthenticateService } = require("../../middlewares/serviceAuthMiddleware");
const controller = require("../../controllers/events/loginEventController");
const validate = require("../../middlewares/validator");
const { loginEventSchema } = require("../../validators/eventValidator");

router.post("/login", auhthenticateService, validate(loginEventSchema), controller.createLoginEvent);

module.exports = router;
