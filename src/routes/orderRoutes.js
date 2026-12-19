const express = require('express');
const router = express.Router();

const orderController = require('../controllers/orderController');
const paymentController = require('../controllers/paymentController');
const identifyCustomer = require('../middleware/identifyCustomer');
const authOrGuest = require('../middleware/authOrGuest');
const authenticateToken = require('../middleware/authenticate');
const requirePermission = require('../middleware/requirePermission');
const validate = require('../middleware/validate');
const { updateStatus } = require('../validators/orderValidators');

// Public: customer places an order from their cart (no login required).
router.post('/', identifyCustomer, orderController.createFromCart);

// Admin/staff: list all orders.
router.get('/', authenticateToken, requirePermission('order_view'), orderController.list);

// Shared: admin/staff can view any order; customers can view their own (guest token).
router.get('/:id', authOrGuest, orderController.getOne);
router.get('/:id/items', authOrGuest, orderController.getItems);
router.get('/:id/receipt', authOrGuest, orderController.receipt);
router.get('/:orderId/payment', authOrGuest, paymentController.getByOrder);

// Admin/staff only: order lifecycle management.
router.patch('/:id/status', authenticateToken, requirePermission('order_update'), validate(updateStatus), orderController.updateStatus);
router.patch('/:id/cancel', authenticateToken, requirePermission('order_cancel'), orderController.cancel);

module.exports = router;
