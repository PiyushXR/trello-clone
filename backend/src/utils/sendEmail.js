const nodemailer = require('nodemailer');
const env = require('../config/env');
const ApiError = require('./ApiError');

let transporter;

/**
 * Lazily creates a singleton nodemailer transporter.
 */
const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE, // true for port 465, false for other ports
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return transporter;
};

/**
 * Sends an email. Throws an ApiError if sending fails so callers can
 * decide how to handle it (e.g. roll back a password reset request).
 *
 * @param {{ to: string, subject: string, html: string, text?: string }} options
 */
const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const mailer = getTransporter();
    await mailer.sendMail({
      from: env.EMAIL_FROM,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]*>?/gm, ''),
    });
  } catch (error) {
    throw new ApiError(500, `Failed to send email: ${error.message}`);
  }
};

module.exports = sendEmail;
