const { error } = require('../utils/response');

function notFound(req, res) {
  return error(res, { message: `Route not found: ${req.method} ${req.originalUrl}`, statusCode: 404 });
}

module.exports = notFound;
