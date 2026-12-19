function addItem(req) {
  const errors = [];
  const { productId, quantity } = req.body;
  if (!productId) errors.push('productId is required');
  if (quantity !== undefined && Number(quantity) < 1) errors.push('quantity must be at least 1');
  return errors;
}

module.exports = { addItem };
