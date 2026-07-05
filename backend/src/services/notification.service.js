const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const sendEmail = require('../utils/sendEmail');
const logger = require('../utils/logger');
const env = require('../config/env');

/**
 * Creates a notification in the DB, emits it in real time via
 * Socket.io if an `io` instance is provided, and optionally sends a
 * transactional email. Email failures are logged but never block the
 * in-app notification — a bad SMTP config shouldn't break task assignment.
 *
 * @param {object} params
 * @param {string} params.receiver - User ID of the recipient
 * @param {string} [params.sender] - User ID of the actor who triggered this
 * @param {string} params.type - One of NOTIFICATION_TYPES
 * @param {string} params.message - Short in-app message
 * @param {string} [params.link] - Deep link into the frontend
 * @param {object} [params.email] - Optional { to, subject, html } to also send via email
 * @param {import('socket.io').Server} [io]
 */
const createNotification = async ({ receiver, sender, type, message, link, email }, io = null) => {
  const notification = await Notification.create({ receiver, sender, type, message, link });

  if (io) {
    io.to(`user:${receiver.toString()}`).emit('notification:new', notification);
  }

  if (email) {
    sendEmail(email).catch((error) => {
      logger.error(`Failed to send notification email to ${email.to}: ${error.message}`);
    });
  }

  return notification;
};

const getUserNotifications = async (
  userId,
  { page = 1, limit = env.PAGINATION_DEFAULT_LIMIT, unreadOnly = false } = {}
) => {
  const filter = { receiver: userId };
  if (unreadOnly) filter.read = false;

  const safeLimit = Math.min(limit, env.PAGINATION_MAX_LIMIT);
  const skip = (page - 1) * safeLimit;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .populate('sender', 'name email avatar')
      .lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ receiver: userId, read: false }),
  ]);

  return {
    notifications,
    pagination: { page, limit: safeLimit, total, pages: Math.ceil(total / safeLimit) },
    unreadCount,
  };
};

const markAsRead = async (notificationId, userId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, receiver: userId },
    { read: true },
    { new: true }
  );

  if (!notification) throw ApiError.notFound('Notification not found');
  return notification;
};

const markAllAsRead = async (userId) => {
  await Notification.updateMany({ receiver: userId, read: false }, { read: true });
};

const deleteNotification = async (notificationId, userId) => {
  const notification = await Notification.findOneAndDelete({
    _id: notificationId,
    receiver: userId,
  });
  if (!notification) throw ApiError.notFound('Notification not found');
};

module.exports = {
  createNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};
