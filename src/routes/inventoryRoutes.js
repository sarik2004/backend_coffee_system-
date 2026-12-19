const express = require('express');
const router = express.Router();

const inventoryController = require('../controllers/inventoryController');
const authenticateToken = require('../middleware/authenticate');
const requirePermission = require('../middleware/requirePermission');

router.use(authenticateToken);

router.get('/', requirePermission('inventory_view'), inventoryController.list);
router.get('/transactions', requirePermission('inventory_view'), inventoryController.transactions);
router.get('/:productId', requirePermission('inventory_view'), inventoryController.getOne);
router.post('/stock-in', requirePermission('inventory_create'), inventoryController.stockIn);
router.post('/adjust', requirePermission('inventory_update'), inventoryController.adjust);

module.exports = router;
