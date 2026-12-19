const METHODS = ['cash', 'qr', 'card', 'other'];

function createPayment(req) {
  const errors = [];
  const { orderId, paymentMethod } = req.body;
  if (!orderId) errors.push('orderId is required');
  if (!paymentMethod || !METHODS.includes(paymentMethod)) {
    errors.push(`paymentMethod must be one of: ${METHODS.join(', ')}`);
  }
  return errors;
}

module.exports = { createPayment, METHODS };
