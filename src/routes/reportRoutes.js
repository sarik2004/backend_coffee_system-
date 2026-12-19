const express = require('express');
const router = express.Router();

const reportController = require('../controllers/reportController');
const authenticateToken = require('../middleware/authenticate');
const requirePermission = require('../middleware/requirePermission');

router.use(authenticateToken, requirePermission('report_view'));

router.get('/dashboard', reportController.dashboard);
router.get('/sales', reportController.sales);
router.get('/expenses', reportController.expenses);
router.get('/profit', reportController.profit);
router.get('/best-selling', reportController.bestSelling);
router.get('/customers', reportController.customers);

module.exports = router;
