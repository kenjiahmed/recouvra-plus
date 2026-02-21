const ApiResponse = require('../utils/apiResponse');

const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map(detail => detail.message);
      
      return res.status(400).json(
        ApiResponse.error('Erreur de validation', 400, errors)
      );
    }

    req.body = value;
    next();
  };
};

module.exports = validate;
