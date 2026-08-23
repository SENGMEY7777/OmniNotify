const eventService = require("../../services/banking/eventService");
const sendResponse = require("../../utils/responeHelper");

const createTransaction = async (req, res) => {
    try {
        const notification = await eventService.processTransactionEvent(req.body || {});
        sendResponse(res, 202, true, "Transaction notification queued successfully", notification);
    } catch (error) {
        sendResponse(res, 400, false, error.message);
    }
}

// const getOptTemplate = async (req, res) => {

// }

module.exports = {
    createTransaction,
    // getOptTemplate
}
