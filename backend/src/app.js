const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const compression = require('compression');
const hpp = require('hpp');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const sanitizeInputs = require('./middleware/sanitize.middleware');
const rateLimit = require('express-rate-limit');

const env = require('./config/env');
const routes = require('./routes');
const errorHandler = require('./middleware/error.middleware');
const notFound = require('./middleware/notFound.middleware');
const logger = require('./utils/logger');

const app = express();

// Trust the first proxy hop (needed for correct req.ip / rate-limiting
// behind Render's / any reverse proxy's load balancer)
app.set('trust proxy', 1);

// ------------------------------------------------------------------
// Security middleware
// ------------------------------------------------------------------
app.use(
  helmet({
    // Allow the API to be called cross-origin (from the Vercel-hosted
    // frontend) without helmet's default same-origin resource policy
    // blocking it.
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  })
);

// Gzip/deflate compress all responses — cheap win for JSON payload size.
app.use(compression());

// ------------------------------------------------------------------
// Body parsing
// ------------------------------------------------------------------
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ------------------------------------------------------------------
// Data sanitization & injection prevention
// ------------------------------------------------------------------
// Strips out any keys starting with '$' or containing '.' from
// req.body/req.query/req.params, neutralizing NoSQL injection attempts
// like { "email": { "$gt": "" } }.
app.use(
  mongoSanitize({
    replaceWith: '_',
    onSanitize: ({ key }) => {
      logger.warn(`[SECURITY] Sanitized a potentially malicious key: "${key}"`);
    },
  })
);

// Strips any HTML/script tags out of req.body/req.query/req.params
// values, mitigating stored/reflected XSS from user-supplied text
// (task titles, comments, workspace names, etc). Custom middleware
// backed by the actively-maintained `xss` package (see
// middleware/sanitize.middleware.js) — the once-common `xss-clean`
// package is unmaintained and flagged deprecated on npm.
app.use(sanitizeInputs);

// Prevents HTTP Parameter Pollution, e.g. ?sortBy=title&sortBy=priority
// resolving to an array and breaking a query built assuming a string.
app.use(hpp());

// ------------------------------------------------------------------
// Global rate limiter (in addition to the stricter one on /auth)
// ------------------------------------------------------------------
app.use(
  '/api',
  rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests, please try again later.' },
  })
);

// ------------------------------------------------------------------
// Logging — HTTP access logs flow through Winston so they share the
// same transports (console + rotating files) as application logs.
// ------------------------------------------------------------------
if (env.NODE_ENV !== 'test') {
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev', { stream: logger.morganStream }));
}

// ------------------------------------------------------------------
// Attach Socket.io instance to every request (set in server.js)
// ------------------------------------------------------------------
app.use((req, res, next) => {
  req.io = app.get('io');
  next();
});

// ------------------------------------------------------------------
// Routes
// ------------------------------------------------------------------
app.use('/api/v1', routes);

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Trello Clone API is running',
    docs: '/api/v1/health',
  });
});

// ------------------------------------------------------------------
// 404 + global error handler (must be registered last)
// ------------------------------------------------------------------
app.use(notFound);
app.use(errorHandler);

module.exports = app;
