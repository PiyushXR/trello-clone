const { z } = require('zod');
const { ROLES } = require('../constants');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100).optional(),
    avatar: z.string().trim().url('Avatar must be a valid URL').optional().or(z.literal('')),
  }),
});

const changeRoleSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    role: z.enum(Object.values(ROLES)),
  }),
});

const listUsersQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().max(100).optional(),
    role: z.enum(Object.values(ROLES)).optional(),
    isActive: z.enum(['true', 'false']).optional(),
    sortBy: z.enum(['createdAt', 'name', 'email', 'role']).optional(),
    order: z.enum(['asc', 'desc']).optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
});

module.exports = { updateProfileSchema, changeRoleSchema, listUsersQuerySchema };
