const { ZodError } = require('zod');
const ApiError = require('../utils/ApiError');

/**
 * Generic request validation middleware powered by Zod.
 * Pass a schema that validates `{ body, params, query }` and this
 * middleware will parse the request, attach the sanitized/coerced
 * values back onto `req`, and forward validation errors to the
 * global error handler as a 400 with field-level details.
 *
 * @param {import('zod').ZodSchema} schema
 */
const validate = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (parsed.body) req.body = parsed.body;
    if (parsed.params) req.params = parsed.params;
    if (parsed.query) req.query = parsed.query;

    return next();
  } catch (error) {
    if (error instanceof ZodError) {
      const errors = error.errors.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));
      return next(ApiError.badRequest('Validation failed', errors));
    }
    return next(error);
  }
};

module.exports = validate;
