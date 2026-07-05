const { z } = require('zod');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

const createBoardSchema = z.object({
  body: z.object({
    title: z.string().trim().min(1).max(100),
    description: z.string().trim().max(500).optional(),
    workspaceId: objectId,
    background: z.string().trim().optional(),
  }),
});

const updateBoardSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    title: z.string().trim().min(1).max(100).optional(),
    description: z.string().trim().max(500).optional(),
    background: z.string().trim().optional(),
    isArchived: z.boolean().optional(),
  }),
});

const boardIdParamSchema = z.object({
  params: z.object({ id: objectId }),
});

const addBoardMemberSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    email: z.string().trim().email('Invalid email address'),
  }),
});

const listBoardsQuerySchema = z.object({
  params: z.object({ workspaceId: objectId }),
  query: z.object({
    search: z.string().trim().max(100).optional(),
    sortBy: z.enum(['createdAt', 'title']).optional(),
    order: z.enum(['asc', 'desc']).optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
});

module.exports = {
  createBoardSchema,
  updateBoardSchema,
  boardIdParamSchema,
  addBoardMemberSchema,
  listBoardsQuerySchema,
};
