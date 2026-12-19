const express = require('express');
const router = express.Router();

const expenseController = require('../controllers/expenseController');
const authenticateToken = require('../middleware/authenticate');
const requirePermission = require('../middleware/requirePermission');
const validate = require('../middleware/validate');
const { createExpense } = require('../validators/expenseValidators');

router.use(authenticateToken);

router.get('/report', requirePermission('report_view'), expenseController.report);
router.get('/', requirePermission('expense_view'), expenseController.list);
router.get('/:id', requirePermission('expense_view'), expenseController.getOne);
router.post('/', requirePermission('expense_create'), validate(createExpense), expenseController.create);
router.put('/:id', requirePermission('expense_update'), expenseController.update);
router.delete('/:id', requirePermission('expense_update'), expenseController.remove);

module.exports = router;
