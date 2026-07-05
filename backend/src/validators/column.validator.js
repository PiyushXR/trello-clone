const { z } = require('zod');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

const createColumnSchema = z.object({
  body: z.object({
    title: z.string().trim().min(1).max(100),
    boardId: objectId,
    order: z.number().optional(),
  }),
});

const updateColumnSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    title: z.string().trim().min(1).max(100).optional(),
    order: z.number().optional(),
  }),
});

const columnIdParamSchema = z.object({
  params: z.object({ id: objectId }),
});

const reorderColumnsSchema = z.object({
  body: z.object({
    boardId: objectId,
    orderedColumnIds: z.array(objectId).min(1),
  }),
});

module.exports = {
  createColumnSchema,
  updateColumnSchema,
  columnIdParamSchema,
  reorderColumnsSchema,
};
