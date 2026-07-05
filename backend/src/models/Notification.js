const mongoose = require('mongoose');
const { NOTIFICATION_TYPES } = require('../constants');

const { Schema } = mongoose;

const notificationSchema = new Schema(
  {
    receiver: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    type: {
      type: String,
      enum: Object.values(NOTIFICATION_TYPES),
      default: NOTIFICATION_TYPES.TASK_UPDATED,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    link: {
      type: String,
      default: '', // e.g. deep link to /boards/:boardId/tasks/:taskId
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

notificationSchema.index({ receiver: 1, read: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
