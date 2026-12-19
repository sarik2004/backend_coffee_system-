const { v4: uuidv4 } = require('uuid');

/**
 * Generates a human-friendly, mostly-sequential order number.
 * Format: ORD-YYYYMMDD-XXXXXX
 */
function generateOrderNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `ORD-${y}${m}${d}-${rand}`;
}

/**
 * Generates a guest token used to identify a customer who has not logged in.
 */
function generateGuestToken() {
  return `guest_${uuidv4()}`;
}

/**
 * Generates a mock transaction id for QR / card payments.
 */
function generateTransactionId(prefix = 'TXN') {
  return `${prefix}_${uuidv4().replace(/-/g, '').slice(0, 16).toUpperCase()}`;
}

module.exports = { generateOrderNumber, generateGuestToken, generateTransactionId };
