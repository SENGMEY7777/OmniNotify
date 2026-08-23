const router = require("express").Router();
const { auhthenticateService } = require("../../middlewares/serviceAuthMiddleware");

const eventController = require("../../controllers/banking/eventController");

router.post("/transaction", auhthenticateService, eventController.createTransaction);
// router.post("/otp", isLogin, auhthenticateService.getOptTemplate)

module.exports = router;
