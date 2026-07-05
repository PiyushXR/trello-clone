const Task = require('../models/Task');
const Column = require('../models/Column');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');
const logger = require('../utils/logger');
const { getBoardAndAuthorize } = require('./board.service');
const { createNotification } = require('./notification.service');
const { NOTIFICATION_TYPES, TASK_PRIORITY } = require('../constants');
const { taskAssignedTemplate, commentNotificationTemplate } = require('../utils/emailTemplates');

const buildTaskUrl = (boardId, taskId) => `${env.CLIENT_URL}/boards/${boardId}/tasks/${taskId}`;

const getTaskAndAuthorize = async (taskId, userId) => {
  const task = await Task.findById(taskId);
  if (!task) throw ApiError.notFound('Task not found');

  await getBoardAndAuthorize(task.boardId, userId);

  return task;
};

const logActivity = (task, userId, action, meta = {}) => {
  task.activity.unshift({ user: userId, action, meta, createdAt: new Date() });
  // keep activity log bounded to the last 100 entries
  if (task.activity.length > 100) task.activity = task.activity.slice(0, 100);
};

/**
 * Notifies (in-app + email) a batch of user IDs that they were assigned
 * to a task. Skips the actor themselves and looks up recipient details
 * in a single query to avoid N+1 lookups.
 */
const notifyAssignees = async (assigneeIds, task, actorId, io) => {
  const targetIds = assigneeIds
    .map((id) => id.toString())
    .filter((id) => id !== actorId.toString());

  if (targetIds.length === 0) return;

  const [recipients, actor] = await Promise.all([
    User.find({ _id: { $in: targetIds } }).select('name email').lean(),
    User.findById(actorId).select('name').lean(),
  ]);

  const taskUrl = buildTaskUrl(task.boardId, task._id);

  await Promise.all(
    recipients.map((recipient) =>
      createNotification(
        {
          receiver: recipient._id,
          sender: actorId,
          type: NOTIFICATION_TYPES.TASK_ASSIGNED,
          message: `You were assigned to task "${task.title}"`,
          link: `/boards/${task.boardId}/tasks/${task._id}`,
          email: {
            to: recipient.email,
            subject: `You were assigned: ${task.title}`,
            html: taskAssignedTemplate(recipient.name, task, actor?.name || 'A teammate', taskUrl),
          },
        },
        io
      )
    )
  );
};

const createTask = async (userId, payload, io = null) => {
  const { title, description, dueDate, labels, priority, assignedTo, columnId, boardId } = payload;

  await getBoardAndAuthorize(boardId, userId);

  const column = await Column.findOne({ _id: columnId, boardId });
  if (!column) throw ApiError.notFound('Column not found on this board');

  let order = payload.order;
  if (order === undefined) {
    const lastTask = await Task.findOne({ columnId }).sort({ order: -1 }).select('order').lean();
    order = lastTask ? lastTask.order + 1 : 0;
  }

  const task = await Task.create({
    title,
    description,
    dueDate,
    labels,
    priority,
    assignedTo,
    columnId,
    boardId,
    order,
    createdBy: userId,
    activity: [{ user: userId, action: 'created this task', createdAt: new Date() }],
  });

  if (assignedTo && assignedTo.length > 0) {
    notifyAssignees(assignedTo, task, userId, io).catch((error) =>
      logger.error(`Failed to notify assignees for task ${task._id}: ${error.message}`)
    );
  }

  return task;
};

const getColumnTasks = async (columnId, userId) => {
  const column = await Column.findById(columnId).lean();
  if (!column) throw ApiError.notFound('Column not found');

  await getBoardAndAuthorize(column.boardId, userId);

  return Task.find({ columnId }).sort({ order: 1 }).populate('assignedTo', 'name email avatar').lean();
};

/**
 * Board-wide task search with filtering, sorting, and pagination.
 * Intentionally separate from `getColumnTasks` (which powers the
 * drag-and-drop board view and must preserve exact `order`) — this
 * endpoint is for the search/filter experience across an entire board.
 */
const searchBoardTasks = async (boardId, userId, queryParams = {}) => {
  await getBoardAndAuthorize(boardId, userId);

  const {
    search,
    priority,
    assignedTo,
    isCompleted,
    labelName,
    dueBefore,
    dueAfter,
    sortBy = 'createdAt',
    order = 'desc',
    page = 1,
    limit = env.PAGINATION_DEFAULT_LIMIT,
  } = queryParams;

  const filter = { boardId };

  if (search) {
    filter.$text = { $search: search };
  }
  if (priority && Object.values(TASK_PRIORITY).includes(priority)) {
    filter.priority = priority;
  }
  if (assignedTo) {
    filter.assignedTo = assignedTo;
  }
  if (isCompleted !== undefined) {
    filter.isCompleted = isCompleted === 'true' || isCompleted === true;
  }
  if (labelName) {
    filter['labels.name'] = labelName;
  }
  if (dueBefore || dueAfter) {
    filter.dueDate = {};
    if (dueBefore) filter.dueDate.$lte = new Date(dueBefore);
    if (dueAfter) filter.dueDate.$gte = new Date(dueAfter);
  }

  const allowedSortFields = ['createdAt', 'dueDate', 'priority', 'title', 'order'];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const sortDirection = order === 'asc' ? 1 : -1;

  const safeLimit = Math.min(Number(limit) || env.PAGINATION_DEFAULT_LIMIT, env.PAGINATION_MAX_LIMIT);
  const safePage = Math.max(Number(page) || 1, 1);
  const skip = (safePage - 1) * safeLimit;

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .sort({ [sortField]: sortDirection })
      .skip(skip)
      .limit(safeLimit)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .lean(),
    Task.countDocuments(filter),
  ]);

  return {
    tasks,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      pages: Math.ceil(total / safeLimit) || 1,
    },
  };
};

const getTaskById = async (taskId, userId) => {
  const task = await getTaskAndAuthorize(taskId, userId);
  return task.populate([
    { path: 'assignedTo', select: 'name email avatar' },
    { path: 'comments.author', select: 'name email avatar' },
    { path: 'activity.user', select: 'name email avatar' },
    { path: 'createdBy', select: 'name email avatar' },
  ]);
};

const updateTask = async (taskId, userId, updates, io = null) => {
  const task = await getTaskAndAuthorize(taskId, userId);

  const allowedFields = [
    'title',
    'description',
    'dueDate',
    'labels',
    'priority',
    'assignedTo',
    'isCompleted',
  ];

  const previousAssignees = task.assignedTo.map((a) => a.toString());

  allowedFields.forEach((field) => {
    if (updates[field] !== undefined) task[field] = updates[field];
  });

  logActivity(task, userId, 'updated this task');
  await task.save();

  // Notify newly-assigned users only (not everyone re-saved on every update)
  if (updates.assignedTo) {
    const newAssignees = updates.assignedTo.filter(
      (id) => !previousAssignees.includes(id.toString())
    );
    if (newAssignees.length > 0) {
      notifyAssignees(newAssignees, task, userId, io).catch((error) =>
        logger.error(`Failed to notify assignees for task ${task._id}: ${error.message}`)
      );
    }
  }

  return task;
};

const deleteTask = async (taskId, userId) => {
  const task = await getTaskAndAuthorize(taskId, userId);
  await task.deleteOne();
  return task;
};

/**
 * Moves a task between columns (or reorders within the same column)
 * as part of a drag-and-drop operation. Re-indexes the `order` field
 * of all affected tasks in both the source and destination columns.
 */
const moveTask = async (taskId, userId, { sourceColumnId, destinationColumnId, destinationIndex }) => {
  const task = await getTaskAndAuthorize(taskId, userId);

  if (destinationColumnId !== sourceColumnId) {
    const destinationColumn = await Column.findOne({
      _id: destinationColumnId,
      boardId: task.boardId,
    }).lean();
    if (!destinationColumn) throw ApiError.notFound('Destination column not found on this board');
  }

  // Pull all tasks from the source column (excluding the one being moved)
  const sourceTasks = await Task.find({ columnId: sourceColumnId, _id: { $ne: taskId } })
    .sort({ order: 1 })
    .select('_id order')
    .lean();

  if (sourceColumnId === destinationColumnId) {
    // Reordering within the same column
    sourceTasks.splice(destinationIndex, 0, { _id: task._id });
    task.columnId = destinationColumnId;

    const bulkOps = sourceTasks.map((t, index) => ({
      updateOne: { filter: { _id: t._id }, update: { $set: { order: index } } },
    }));
    await Task.bulkWrite(bulkOps);
  } else {
    // Moving to a different column
    const destinationTasks = await Task.find({ columnId: destinationColumnId })
      .sort({ order: 1 })
      .select('_id order')
      .lean();
    destinationTasks.splice(destinationIndex, 0, { _id: task._id });
    task.columnId = destinationColumnId;

    logActivity(task, userId, 'moved this task', {
      from: sourceColumnId,
      to: destinationColumnId,
    });

    const sourceBulkOps = sourceTasks.map((t, index) => ({
      updateOne: { filter: { _id: t._id }, update: { $set: { order: index } } },
    }));
    const destinationBulkOps = destinationTasks.map((t, index) => ({
      updateOne: {
        filter: { _id: t._id },
        update: { $set: { order: index, columnId: destinationColumnId } },
      },
    }));

    if (sourceBulkOps.length > 0) await Task.bulkWrite(sourceBulkOps);
    if (destinationBulkOps.length > 0) await Task.bulkWrite(destinationBulkOps);
  }

  await task.save();
  return task;
};

const addComment = async (taskId, userId, text, io = null) => {
  const task = await getTaskAndAuthorize(taskId, userId);

  task.comments.push({ author: userId, text, createdAt: new Date() });
  logActivity(task, userId, 'added a comment');
  await task.save();

  const populated = await task.populate('comments.author', 'name email avatar');
  const newComment = populated.comments[populated.comments.length - 1];

  const notifyIds = new Set([
    ...task.assignedTo.map((id) => id.toString()),
    task.createdBy.toString(),
  ]);
  notifyIds.delete(userId.toString());

  if (notifyIds.size > 0) {
    const [recipients, commenter] = await Promise.all([
      User.find({ _id: { $in: Array.from(notifyIds) } }).select('name email').lean(),
      User.findById(userId).select('name').lean(),
    ]);

    const taskUrl = buildTaskUrl(task.boardId, task._id);

    await Promise.all(
      recipients.map((recipient) =>
        createNotification(
          {
            receiver: recipient._id,
            sender: userId,
            type: NOTIFICATION_TYPES.TASK_COMMENT,
            message: `New comment on task "${task.title}"`,
            link: `/boards/${task.boardId}/tasks/${task._id}`,
            email: {
              to: recipient.email,
              subject: `New comment on "${task.title}"`,
              html: commentNotificationTemplate(
                recipient.name,
                commenter?.name || 'A teammate',
                task,
                text,
                taskUrl
              ),
            },
          },
          io
        )
      )
    ).catch((error) => logger.error(`Failed to notify commenters for task ${task._id}: ${error.message}`));
  }

  return newComment;
};

const deleteComment = async (taskId, commentId, userId) => {
  const task = await getTaskAndAuthorize(taskId, userId);

  const comment = task.comments.id(commentId);
  if (!comment) throw ApiError.notFound('Comment not found');

  if (comment.author.toString() !== userId.toString()) {
    throw ApiError.forbidden('You can only delete your own comments');
  }

  comment.deleteOne();
  await task.save();

  return task;
};

const reorderTasks = async (userId, { columnId, orderedTaskIds }) => {
  const column = await Column.findById(columnId).lean();
  if (!column) throw ApiError.notFound('Column not found');
  await getBoardAndAuthorize(column.boardId, userId);

  const bulkOps = orderedTaskIds.map((taskId, index) => ({
    updateOne: {
      filter: { _id: taskId, columnId },
      update: { $set: { order: index } },
    },
  }));

  await Task.bulkWrite(bulkOps);

  return Task.find({ columnId }).sort({ order: 1 }).lean();
};

module.exports = {
  getTaskAndAuthorize,
  createTask,
  getColumnTasks,
  searchBoardTasks,
  getTaskById,
  updateTask,
  deleteTask,
  moveTask,
  addComment,
  deleteComment,
  reorderTasks,
};
