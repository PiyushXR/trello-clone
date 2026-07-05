const { z } = require('zod');
const { WORKSPACE_ROLES } = require('../constants');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

const createWorkspaceSchema = z.object({
  body: z.object({
    title: z.string().trim().min(2).max(100),
    description: z.string().trim().max(500).optional(),
  }),
});

const updateWorkspaceSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    title: z.string().trim().min(2).max(100).optional(),
    description: z.string().trim().max(500).optional(),
  }),
});

const workspaceIdParamSchema = z.object({
  params: z.object({ id: objectId }),
});

const addMemberSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    email: z.string().trim().email('Invalid email address'),
    role: z.enum(Object.values(WORKSPACE_ROLES)).optional(),
  }),
});

const removeMemberSchema = z.object({
  params: z.object({ id: objectId, memberId: objectId }),
});

const listWorkspacesQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().max(100).optional(),
    sortBy: z.enum(['createdAt', 'title']).optional(),
    order: z.enum(['asc', 'desc']).optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
});

module.exports = {
  createWorkspaceSchema,
  updateWorkspaceSchema,
  workspaceIdParamSchema,
  addMemberSchema,
  removeMemberSchema,
  listWorkspacesQuerySchema,
};
