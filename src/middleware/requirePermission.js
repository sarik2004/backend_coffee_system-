const AppError = require('../utils/AppError');

/**
 * Restricts a route to users who hold a specific permission.
 * Admins automatically bypass this check and are always allowed through.
 * Staff must have the named permission assigned via UserPermission.
 *
 * Usage: requirePermission('product_create')
 */
function requirePermission(permissionName) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    // Admin bypasses all individual permission checks.
    if (req.user.role === 'admin') {
      return next();
    }

    const userPermissions = (req.user.permissions || []).map((p) => p.name);

    if (!userPermissions.includes(permissionName)) {
      return next(new AppError(`You do not have the '${permissionName}' permission`, 403));
    }

    next();
  };
}

module.exports = requirePermission;
