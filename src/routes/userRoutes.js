const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');
const authenticateToken = require('../middleware/authenticate');
const requirePermission = require('../middleware/requirePermission');
const requireRole = require('../middleware/requireRole');

router.use(authenticateToken);

router.get('/', requirePermission('user_view'), userController.list);
router.get('/:id', requirePermission('user_view'), userController.getOne);
router.get('/:id/permissions', requirePermission('user_view'), userController.getPermissions);

// User creation, updates, deletion, and permission assignment are admin-only
// (this is how staff permissions are configured in the first place).
router.post('/', requireRole('admin'), userController.create);
router.put('/:id', requireRole('admin'), userController.update);
router.delete('/:id', requireRole('admin'), userController.remove);
router.patch('/:id/status', requireRole('admin'), userController.updateStatus);
router.put('/:id/permissions', requireRole('admin'), userController.updatePermissions);

module.exports = router;
