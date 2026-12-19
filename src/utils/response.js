
function success(res, { message = 'Success', data = {}, statusCode = 200, meta = null }) {
  const payload = { success: true, message, data };
  if (meta) payload.meta = meta;
  return res.status(statusCode).json(payload);
}

function error(res, { message = 'Something went wrong', statusCode = 500, error: err = null }) {
  return res.status(statusCode).json({ success: false, message, error: err });
}

module.exports = { success, error };
