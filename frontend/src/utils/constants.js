export const ROLES = {
  ADMIN: 'Admin',
  MEMBER: 'Member',
};

export const WORKSPACE_ROLES = {
  OWNER: 'owner',
  ADMIN: 'admin',
  MEMBER: 'member',
};

export const TASK_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
};

export const PRIORITY_META = {
  low: { label: 'Low', color: 'text-sage-500', bg: 'bg-sage-50', dot: 'bg-sage-400' },
  medium: { label: 'Medium', color: 'text-amber-600', bg: 'bg-amber-50', dot: 'bg-amber-400' },
  high: { label: 'High', color: 'text-orange-600', bg: 'bg-orange-50', dot: 'bg-orange-400' },
  urgent: { label: 'Urgent', color: 'text-coral-500', bg: 'bg-coral-50', dot: 'bg-coral-400' },
};

export const LABEL_COLORS = [
  { name: 'Sage', value: '#6fa85e' },
  { name: 'Amber', value: '#e8a33d' },
  { name: 'Coral', value: '#e85d5d' },
  { name: 'Violet', value: '#8b6fd6' },
  { name: 'Sky', value: '#4f9fd6' },
  { name: 'Rose', value: '#d67a9e' },
];

export const NOTIFICATION_TYPES = {
  TASK_ASSIGNED: 'TASK_ASSIGNED',
  TASK_UPDATED: 'TASK_UPDATED',
  TASK_COMMENT: 'TASK_COMMENT',
  BOARD_INVITE: 'BOARD_INVITE',
  WORKSPACE_INVITE: 'WORKSPACE_INVITE',
  DUE_DATE_REMINDER: 'DUE_DATE_REMINDER',
};

export const SOCKET_EVENTS = {
  JOIN_BOARD: 'board:join',
  LEAVE_BOARD: 'board:leave',
  TASK_CREATED: 'task:created',
  TASK_UPDATED: 'task:updated',
  TASK_DELETED: 'task:deleted',
  TASK_MOVED: 'task:moved',
  COLUMN_CREATED: 'column:created',
  COLUMN_UPDATED: 'column:updated',
  COLUMN_DELETED: 'column:deleted',
  COLUMN_REORDERED: 'column:reordered',
  COMMENT_ADDED: 'task:comment_added',
  COMMENT_DELETED: 'task:comment_deleted',
  NOTIFICATION_NEW: 'notification:new',
};

export const DND_ITEM_TYPES = {
  TASK: 'task',
  COLUMN: 'column',
};
