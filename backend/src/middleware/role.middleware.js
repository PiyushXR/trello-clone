const ApiError = require('../utils/ApiError');

/**
 * Restricts a route to specific application-level roles (Admin, Member).
 * Must be used AFTER the `authenticate` middleware.
 *
 * Usage: router.delete('/:id', authenticate, restrictTo('Admin'), controller);
 *
 * @param  {...string} allowedRoles
 */
const restrictTo = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(ApiError.unauthorized('Authentication required'));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(ApiError.forbidden('You do not have permission to perform this action'));
  }

  return next();
};

module.exports = { restrictTo };
