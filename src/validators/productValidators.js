function createProduct(req) {
  const errors = [];
  const { name, categoryId, price, stock } = req.body;

  if (!name || !name.trim()) errors.push('name is required');
  if (!categoryId) errors.push('category is required');
  if (price === undefined || price === null || price === '') {
    errors.push('price is required');
  } else if (Number(price) < 0) {
    errors.push('price cannot be negative');
  }
  if (stock !== undefined && stock !== null && stock !== '' && Number(stock) < 0) {
    errors.push('stock cannot be negative');
  }
  return errors;
}

function updateProduct(req) {
  const errors = [];
  const { price, stock } = req.body;
  if (price !== undefined && Number(price) < 0) errors.push('price cannot be negative');
  if (stock !== undefined && Number(stock) < 0) errors.push('stock cannot be negative');
  return errors;
}

module.exports = { createProduct, updateProduct };
