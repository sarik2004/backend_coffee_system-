const express = require('express');
const router = express.Router();

const categoryController = require('../controllers/categoryController');
const authenticateToken = require('../middleware/authenticate');
const requirePermission = require('../middleware/requirePermission');
const validate = require('../middleware/validate');
const { createCategory } = require('../validators/categoryValidators');

// Categories can be browsed publicly (customer menu needs this), but writes require auth + permission.
router.get('/', categoryController.list);
router.get('/:id', categoryController.getOne);

router.post('/', authenticateToken, requirePermission('category_create'), validate(createCategory), categoryController.create);
router.put('/:id', authenticateToken, requirePermission('category_update'), categoryController.update);
router.delete('/:id', authenticateToken, requirePermission('category_delete'), categoryController.remove);

module.exports = router;
