/**
 * Wraps an async Express route/controller handler so that any rejected
 * promise (thrown error) is automatically forwarded to `next()`, which
 * in turn is caught by the global error-handling middleware.
 *
 * Usage:
 *   router.get('/', asyncHandler(async (req, res) => { ... }));
 *
 * @param {Function} requestHandler
 * @returns {Function}
 */
const asyncHandler = (requestHandler) => (req, res, next) => {
  Promise.resolve(requestHandler(req, res, next)).catch(next);
};

module.exports = asyncHandler;
