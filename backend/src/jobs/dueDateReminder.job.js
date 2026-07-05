const cron = require('node-cron');
const Task = require('../models/Task');
const env = require('../config/env');
const logger = require('../utils/logger');
const { createNotification } = require('../services/notification.service');
const { dueDateReminderTemplate } = require('../utils/emailTemplates');
const { NOTIFICATION_TYPES } = require('../constants');

/**
 * Finds tasks whose due date falls within the configured reminder
 * window (default: next 24 hours), haven't been completed, and
 * haven't already had a reminder sent — then notifies every assignee
 * both in-app and via email. Marks `dueDateReminderSentAt` so the
 * same task is never reminded twice.
 */
const runDueDateReminderJob = async (io = null) => {
  const now = new Date();
  const windowEnd = new Date(now.getTime() + env.DUE_DATE_REMINDER_WINDOW_HOURS * 60 * 60 * 1000);

  try {
    const tasks = await Task.find({
      dueDate: { $gte: now, $lte: windowEnd },
      isCompleted: false,
      dueDateReminderSentAt: null,
    })
      .populate('assignedTo', 'name email')
      .select('title dueDate boardId assignedTo dueDateReminderSentAt')
      .lean(false); // need mongoose documents so we can save() the flag

    if (tasks.length === 0) {
      logger.info('[CRON] Due-date reminder job: no tasks due for reminder');
      return;
    }

    for (const task of tasks) {
      if (!task.assignedTo || task.assignedTo.length === 0) {
        task.dueDateReminderSentAt = new Date();
        // eslint-disable-next-line no-await-in-loop
        await task.save();
        continue;
      }

      const taskUrl = `${env.CLIENT_URL}/boards/${task.boardId}/tasks/${task._id}`;

      // eslint-disable-next-line no-await-in-loop
      await Promise.all(
        task.assignedTo.map((assignee) =>
          createNotification(
            {
              receiver: assignee._id,
              type: NOTIFICATION_TYPES.DUE_DATE_REMINDER,
              message: `Task "${task.title}" is due soon`,
              link: `/boards/${task.boardId}/tasks/${task._id}`,
              email: {
                to: assignee.email,
                subject: `Reminder: "${task.title}" is due soon`,
                html: dueDateReminderTemplate(assignee.name, task, taskUrl),
              },
            },
            io
          )
        )
      );

      task.dueDateReminderSentAt = new Date();
      // eslint-disable-next-line no-await-in-loop
      await task.save();
    }

    logger.info(`[CRON] Due-date reminder job: processed ${tasks.length} task(s)`);
  } catch (error) {
    logger.error(`[CRON] Due-date reminder job failed: ${error.message}`);
  }
};

/**
 * Registers the cron schedule. Called once from server.js after the
 * DB connection and Socket.io server are both ready.
 */
const scheduleDueDateReminderJob = (io) => {
  cron.schedule(env.DUE_DATE_REMINDER_CRON, () => runDueDateReminderJob(io));
  logger.info(`[CRON] Due-date reminder job scheduled: "${env.DUE_DATE_REMINDER_CRON}"`);
};

module.exports = { scheduleDueDateReminderJob, runDueDateReminderJob };
