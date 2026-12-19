function createTable(req) {
  const errors = [];
  if (!req.body.tableNumber || !String(req.body.tableNumber).trim()) {
    errors.push('tableNumber is required');
  }
  return errors;
}

function updateStatus(req) {
  const errors = [];
  const allowed = ['available', 'occupied', 'reserved', 'inactive'];
  if (!req.body.status || !allowed.includes(req.body.status)) {
    errors.push(`status must be one of: ${allowed.join(', ')}`);
  }
  return errors;
}

module.exports = { createTable, updateStatus };
