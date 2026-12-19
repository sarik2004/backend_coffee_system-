const express = require('express');
const router = express.Router();

const productController = require('../controllers/productController');
const authenticateToken = require('../middleware/authenticate');
const requirePermission = require('../middleware/requirePermission');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const { createProduct, updateProduct } = require('../validators/productValidators');

// Public browsing (customer menu)
router.get('/search', productController.search);
router.get('/category/:categoryId', productController.byCategory);
router.get('/', productController.list);
router.get('/:id', productController.getOne);

// Protected management routes
router.post(
  '/',
  authenticateToken,
  requirePermission('product_create'),
  upload.array('images', 10),
  validate(createProduct),
  productController.create
);

router.put(
  '/:id',
  authenticateToken,
  requirePermission('product_update'),
  upload.array('images', 10),
  validate(updateProduct),
  productController.update
);

router.delete('/:id', authenticateToken, requirePermission('product_delete'), productController.remove);
router.delete('/images/:imageId', authenticateToken, requirePermission('product_update'), productController.deleteImage);
router.patch('/images/:imageId/primary', authenticateToken, requirePermission('product_update'), productController.setPrimaryImage);

module.exports = router;
