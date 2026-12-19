const express = require('express');
const router = express.Router();

router.use('/auth', require('./authRoutes'));
router.use('/categories', require('./categoryRoutes'));
router.use('/products', require('./productRoutes'));
router.use('/tables', require('./tableRoutes'));
router.use('/cart', require('./cartRoutes'));
router.use('/orders', require('./orderRoutes'));
router.use('/payments', require('./paymentRoutes'));
router.use('/inventory', require('./inventoryRoutes'));
router.use('/customers', require('./customerRoutes'));
router.use('/expenses', require('./expenseRoutes'));
router.use('/reports', require('./reportRoutes'));
router.use('/users', require('./userRoutes'));

router.get('/health', (req, res) => res.json({ success: true, message: 'API is healthy', data: { uptime: process.uptime() } }));

module.exports = router;
