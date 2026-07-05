const { z } = require('zod');
const { TASK_PRIORITY } = require('../constants');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

const labelSchema = z.object({
  name: z.string().trim().max(50).optional(),
  color: z.string().trim().max(20).optional(),
});

const createTaskSchema = z.object({
  body: z.object({
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(5000).optional(),
    dueDate: z.string().datetime().optional().nullable(),
    labels: z.array(labelSchema).optional(),
    priority: z.enum(Object.values(TASK_PRIORITY)).optional(),
    assignedTo: z.array(objectId).optional(),
    columnId: objectId,
    boardId: objectId,
    order: z.number().optional(),
  }),
});

const updateTaskSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(5000).optional(),
    dueDate: z.string().datetime().optional().nullable(),
    labels: z.array(labelSchema).optional(),
    priority: z.enum(Object.values(TASK_PRIORITY)).optional(),
    assignedTo: z.array(objectId).optional(),
    isCompleted: z.boolean().optional(),
  }),
});

const taskIdParamSchema = z.object({
  params: z.object({ id: objectId }),
});

const moveTaskSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    sourceColumnId: objectId,
    destinationColumnId: objectId,
    destinationIndex: z.number().min(0),
  }),
});

const addCommentSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    text: z.string().trim().min(1).max(2000),
  }),
});

const reorderTasksSchema = z.object({
  body: z.object({
    columnId: objectId,
    orderedTaskIds: z.array(objectId).min(1),
  }),
});

const searchBoardTasksSchema = z.object({
  params: z.object({ boardId: objectId }),
  query: z.object({
    search: z.string().trim().max(200).optional(),
    priority: z.enum(Object.values(TASK_PRIORITY)).optional(),
    assignedTo: objectId.optional(),
    isCompleted: z.enum(['true', 'false']).optional(),
    labelName: z.string().trim().max(50).optional(),
    dueBefore: z.string().datetime().optional(),
    dueAfter: z.string().datetime().optional(),
    sortBy: z.enum(['createdAt', 'dueDate', 'priority', 'title', 'order']).optional(),
    order: z.enum(['asc', 'desc']).optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
});

module.exports = {
  createTaskSchema,
  updateTaskSchema,
  taskIdParamSchema,
  moveTaskSchema,
  addCommentSchema,
  reorderTasksSchema,
  searchBoardTasksSchema,
};
