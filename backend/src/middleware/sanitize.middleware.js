const xss = require('xss');

/**
 * Recursively walks a value (string, array, or plain object) and runs
 * every string through the `xss` library, stripping/escaping any HTML
 * or script content. This replaces the unmaintained `xss-clean`
 * package (last published 2016, flagged deprecated on npm) with the
 * actively-maintained `xss` library wrapped in equivalent middleware.
 */
const deepSanitize = (value) => {
  if (typeof value === 'string') {
    return xss(value, {
      // Strip all HTML tags entirely rather than allowing a safe
      // subset — task titles, comments, and names have no legitimate
      // need for rich HTML.
      whiteList: {},
      stripIgnoreTag: true,
      stripIgnoreTagBody: ['script', 'style'],
    });
  }

  if (Array.isArray(value)) {
    return value.map(deepSanitize);
  }

  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const sanitized = {};
    Object.keys(value).forEach((key) => {
      sanitized[key] = deepSanitize(value[key]);
    });
    return sanitized;
  }

  return value;
};

/**
 * Express middleware that sanitizes `req.body`, `req.query`, and
 * `req.params` in place, protecting against stored/reflected XSS from
 * any user-supplied text (task titles, comments, workspace names…).
 */
const sanitizeInputs = (req, res, next) => {
  if (req.body) req.body = deepSanitize(req.body);
  if (req.params) req.params = deepSanitize(req.params);

  // req.query is a getter-only property on some Express/Node versions;
  // mutate its keys in place instead of reassigning the object itself.
  if (req.query) {
    const sanitizedQuery = deepSanitize(req.query);
    Object.keys(req.query).forEach((key) => delete req.query[key]);
    Object.assign(req.query, sanitizedQuery);
  }

  next();
};

module.exports = sanitizeInputs;
