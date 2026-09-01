const router = require("express").Router();
const { auhthenticateService } = require("../../middlewares/serviceAuthMiddleware");

const eventController = require("../../controllers/banking/eventController");
const validate = require("../../middlewares/validator");
const { transactionSchema, otpSchema } = require("../../validators/eventValidator");

router.post("/transaction", auhthenticateService, validate(transactionSchema), eventController.createTransaction);
router.post("/otp", auhthenticateService, validate(otpSchema), eventController.getOptTemplate);

module.exports = router;
