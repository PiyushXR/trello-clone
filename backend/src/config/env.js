const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

/**
 * Central place where all environment variables are read, validated,
 * and given sane defaults. Every other module should import from here
 * instead of touching `process.env` directly.
 */
const requiredInProduction = [
  'MONGO_URI',
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
  'SMTP_HOST',
  'SMTP_USER',
  'SMTP_PASS',
];

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT, 10) || 5000,
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',

  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/trello-clone',

  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || 'dev_access_secret_change_me',
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '15m',

  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret_change_me',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  JWT_REFRESH_COOKIE_EXPIRES_IN_DAYS:
    parseInt(process.env.JWT_REFRESH_COOKIE_EXPIRES_IN_DAYS, 10) || 7,

  BCRYPT_SALT_ROUNDS: parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 12,

  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: parseInt(process.env.SMTP_PORT, 10) || 587,
  SMTP_SECURE: process.env.SMTP_SECURE === 'true',
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASS: process.env.SMTP_PASS,
  EMAIL_FROM: process.env.EMAIL_FROM || 'Trello Clone <no-reply@trelloclone.com>',

  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX, 10) || 300,

  LOG_LEVEL: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'debug'),

  // Cron schedule for the due-date reminder job. Default: every hour, on the hour.
  DUE_DATE_REMINDER_CRON: process.env.DUE_DATE_REMINDER_CRON || '0 * * * *',
  // How many hours ahead of a task's due date to send a reminder.
  DUE_DATE_REMINDER_WINDOW_HOURS: parseInt(process.env.DUE_DATE_REMINDER_WINDOW_HOURS, 10) || 24,

  PAGINATION_DEFAULT_LIMIT: parseInt(process.env.PAGINATION_DEFAULT_LIMIT, 10) || 20,
  PAGINATION_MAX_LIMIT: parseInt(process.env.PAGINATION_MAX_LIMIT, 10) || 100,
};

function validateEnv() {
  if (env.NODE_ENV === 'production') {
    const missing = requiredInProduction.filter((key) => !process.env[key]);
    if (missing.length > 0) {
      // eslint-disable-next-line no-console
      console.error(`[ENV] Missing required environment variables: ${missing.join(', ')}`);
      process.exit(1);
    }
  }
}

validateEnv();

module.exports = env;
