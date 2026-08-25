const router = require("express").Router();
const { auhthenticateService } = require("../../middlewares/serviceAuthMiddleware");
const controller = require("../../controllers/events/loginEventController");

router.post("/login", auhthenticateService, controller.createLoginEvent);

module.exports = router;
