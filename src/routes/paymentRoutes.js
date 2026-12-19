const express = require('express');
const router = express.Router();

const paymentController = require('../controllers/paymentController');
const identifyCustomer = require('../middleware/identifyCustomer');
const authenticateToken = require('../middleware/authenticate');
const requirePermission = require('../middleware/requirePermission');
const validate = require('../middleware/validate');
const { createPayment } = require('../validators/paymentValidators');

// Public: customer pays for their own order (cash/qr/card) as part of the ordering flow.
router.post('/', identifyCustomer, validate(createPayment), paymentController.create);

router.get(
  "/",
  authenticateToken,
  requirePermission("payment_view"),
  paymentController.getAll
);

router.get('/:id', authenticateToken, requirePermission('payment_view'), paymentController.getOne);
router.patch('/:id/status', authenticateToken, requirePermission('payment_create'), paymentController.updateStatus);

module.exports = router;
