const sendResponse = require('../utils/responeHelper');

const validate = (schema, source = 'body') => (req, res, next) =>{
    const {error, value} = schema.validate(req[source],{
        abortEarly: false,
        stripUnknown: true
    });

    if(error){
        let errMsg = error.details.map((d) => d.message).join(', ');
        return sendResponse(res, 400, false, errMsg);
    }

    // req.validateBody or req.validateParams
    const property = `validate${source.charAt(0).toUpperCase() + source.slice(1)}`;
    req[property] = value;
    next();
};

module.exports = validate;
