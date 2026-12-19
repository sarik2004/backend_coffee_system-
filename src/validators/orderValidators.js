const VALID_STATUSES = ['Waiting', 'Preparing', 'Ready', 'Completed', 'Cancelled'];

function updateStatus(req) {
  const errors = [];
  if (!req.body.status || !VALID_STATUSES.includes(req.body.status)) {
    errors.push(`status must be one of: ${VALID_STATUSES.join(', ')}`);
  }
  return errors;
}

function createOrder(req) {
  const errors = [];
  if (!req.body.tableId) errors.push('tableId is required');
  return errors;
}

module.exports = { updateStatus, createOrder, VALID_STATUSES };
