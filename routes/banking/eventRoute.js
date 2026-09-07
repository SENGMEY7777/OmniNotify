const router = require("express").Router();
const { auhthenticateService } = require("../../middlewares/serviceAuthMiddleware");

const eventController = require("../../controllers/banking/eventController");
const validate = require("../../middlewares/validator");
const { transactionSchema, otpSchema } = require("../../validators/eventValidator");
const { coreBankingRateLimiter, recoveryRateLimiter } = require("../../middlewares/rateLimiters");

router.post("/transaction", auhthenticateService, coreBankingRateLimiter, validate(transactionSchema), eventController.createTransaction);
router.post("/otp", auhthenticateService, recoveryRateLimiter, validate(otpSchema), eventController.getOptTemplate);

module.exports = router;
