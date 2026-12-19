const { error } = require('../utils/response');

/**
 * Runs a plain-function validator against req.body/params/query.
 * The validator should return an array of error strings (empty = valid).
 * Usage: router.post('/', validate(validators.createProduct), controller.create)
 */
function validate(validatorFn) {
  return (req, res, next) => {
    const errors = validatorFn(req) || [];
    if (errors.length > 0) {
      return error(res, { message: 'Validation failed', statusCode: 422, error: errors });
    }
    next();
  };
}

module.exports = validate;
