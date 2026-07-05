const winston = require('winston');
const path = require('path');
const fs = require('fs');
const env = require('../config/env');

const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const { combine, timestamp, printf, colorize, errors, json } = winston.format;

/**
 * Human-readable format used in development (colorized, single-line).
 */
const devFormat = combine(
  colorize(),
  timestamp({ format: 'HH:mm:ss' }),
  errors({ stack: true }),
  printf(({ level, message, timestamp: ts, stack }) => {
    return `${ts} ${level}: ${stack || message}`;
  })
);

/**
 * Structured JSON format used in production so logs can be ingested
 * by services like Render's log drains, Datadog, CloudWatch, etc.
 */
const prodFormat = combine(timestamp(), errors({ stack: true }), json());

const logger = winston.createLogger({
  level: env.LOG_LEVEL || (env.NODE_ENV === 'production' ? 'info' : 'debug'),
  format: env.NODE_ENV === 'production' ? prodFormat : devFormat,
  transports: [
    new winston.transports.Console(),
    // Persist warnings/errors to disk regardless of environment so they
    // survive container restarts long enough to be scraped/inspected.
    new winston.transports.File({
      filename: path.join(process.cwd(), 'logs', 'error.log'),
      level: 'error',
      maxsize: 5 * 1024 * 1024, // 5MB
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: path.join(process.cwd(), 'logs', 'combined.log'),
      maxsize: 10 * 1024 * 1024, // 10MB
      maxFiles: 5,
    }),
  ],
  exitOnError: false,
});

/**
 * A stream object compatible with Morgan's `{ stream }` option, so
 * HTTP access logs flow through the same Winston pipeline/transports.
 */
logger.morganStream = {
  write: (message) => logger.info(message.trim()),
};

module.exports = logger;
