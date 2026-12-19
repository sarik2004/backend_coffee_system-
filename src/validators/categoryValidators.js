function createCategory(req) {
  const errors = [];
  if (!req.body.name || !req.body.name.trim()) errors.push('name is required');
  return errors;
}

module.exports = { createCategory };
