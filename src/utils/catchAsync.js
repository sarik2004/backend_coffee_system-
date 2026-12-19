/**
 * Wraps async controller/service functions so thrown errors and
 * rejected promises are forwarded to Express's error handling middleware,
 * avoiding repetitive try/catch blocks in every controller.
 */
module.exports = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
