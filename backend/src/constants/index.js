const ROLES = Object.freeze({
  ADMIN: 'Admin',
  MEMBER: 'Member',
});

const WORKSPACE_ROLES = Object.freeze({
  OWNER: 'owner',
  ADMIN: 'admin',
  MEMBER: 'member',
});

const TASK_PRIORITY = Object.freeze({
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
});

const NOTIFICATION_TYPES = Object.freeze({
  TASK_ASSIGNED: 'TASK_ASSIGNED',
  TASK_UPDATED: 'TASK_UPDATED',
  TASK_COMMENT: 'TASK_COMMENT',
  BOARD_INVITE: 'BOARD_INVITE',
  WORKSPACE_INVITE: 'WORKSPACE_INVITE',
  DUE_DATE_REMINDER: 'DUE_DATE_REMINDER',
});

const COOKIE_NAMES = Object.freeze({
  REFRESH_TOKEN: 'refreshToken',
});

const SOCKET_EVENTS = Object.freeze({
  CONNECTION: 'connection',
  DISCONNECT: 'disconnect',
  JOIN_BOARD: 'board:join',
  LEAVE_BOARD: 'board:leave',
  TASK_CREATED: 'task:created',
  TASK_UPDATED: 'task:updated',
  TASK_DELETED: 'task:deleted',
  TASK_MOVED: 'task:moved',
  COLUMN_CREATED: 'column:created',
  COLUMN_UPDATED: 'column:updated',
  COLUMN_DELETED: 'column:deleted',
  NOTIFICATION_NEW: 'notification:new',
});

module.exports = {
  ROLES,
  WORKSPACE_ROLES,
  TASK_PRIORITY,
  NOTIFICATION_TYPES,
  COOKIE_NAMES,
  SOCKET_EVENTS,
};
