const express = require('express');
const router = express.Router();

const customerController = require('../controllers/customerController');
const authenticateToken = require('../middleware/authenticate');
const requirePermission = require('../middleware/requirePermission');

router.use(authenticateToken);

router.get('/', requirePermission('customer_view'), customerController.list);
router.get('/:id', requirePermission('customer_view'), customerController.getOne);
router.get('/:id/orders', requirePermission('customer_view'), customerController.orderHistory);
router.post('/', requirePermission('customer_create'), customerController.create);
router.put('/:id', requirePermission('customer_update'), customerController.update);
router.delete('/:id', requirePermission('customer_update'), customerController.remove);

module.exports = router;
