const AppError = require('../utils/AppError');

/**
 * Restricts a route to one or more specific roles.
 * Usage: requireRole('admin') or requireRole('admin', 'staff')
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }
    next();
  };
}

module.exports = requireRole;
