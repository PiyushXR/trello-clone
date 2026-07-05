const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');
const logger = require('../utils/logger');
const sendEmail = require('../utils/sendEmail');
const { roleChangedTemplate } = require('../utils/emailTemplates');
const { ROLES } = require('../constants');

/** Escapes regex special characters so user-supplied search text can't
 * be used to build an expensive or malicious regular expression
 * (ReDoS) when passed into a MongoDB $regex query. */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) throw ApiError.notFound('User not found');
  return user;
};

const updateProfile = async (id, updates) => {
  const allowedFields = ['name', 'avatar'];
  const sanitized = {};
  allowedFields.forEach((field) => {
    if (updates[field] !== undefined) sanitized[field] = updates[field];
  });

  const user = await User.findByIdAndUpdate(id, sanitized, {
    new: true,
    runValidators: true,
  });

  if (!user) throw ApiError.notFound('User not found');
  return user;
};

const searchUsersByEmail = async (emailQuery, limit = 10) => {
  const safeLimit = Math.min(Number(limit) || 10, 25);
  const safeQuery = escapeRegex(emailQuery.trim());

  if (!safeQuery) return [];

  return User.find({
    email: { $regex: safeQuery, $options: 'i' },
    isActive: true,
  })
    .select('name email avatar')
    .limit(safeLimit)
    .lean();
};

/**
 * Admin-only paginated user directory with search, role filtering, and
 * sorting — backs an admin panel's "manage users" view.
 */
const listUsers = async (queryParams = {}) => {
  const {
    search,
    role,
    isActive,
    sortBy = 'createdAt',
    order = 'desc',
    page = 1,
    limit = env.PAGINATION_DEFAULT_LIMIT,
  } = queryParams;

  const filter = {};

  if (search) {
    const safeSearch = escapeRegex(search.trim());
    filter.$or = [
      { name: { $regex: safeSearch, $options: 'i' } },
      { email: { $regex: safeSearch, $options: 'i' } },
    ];
  }
  if (role && Object.values(ROLES).includes(role)) {
    filter.role = role;
  }
  if (isActive !== undefined) {
    filter.isActive = isActive === 'true' || isActive === true;
  }

  const allowedSortFields = ['createdAt', 'name', 'email', 'role'];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const sortDirection = order === 'asc' ? 1 : -1;

  const safeLimit = Math.min(Number(limit) || env.PAGINATION_DEFAULT_LIMIT, env.PAGINATION_MAX_LIMIT);
  const safePage = Math.max(Number(page) || 1, 1);
  const skip = (safePage - 1) * safeLimit;

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ [sortField]: sortDirection })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      pages: Math.ceil(total / safeLimit) || 1,
    },
  };
};

/**
 * Changes a user's application-level role (Admin/Member) and emails
 * them a notification. Only callable by an Admin (enforced at the
 * route layer via the `restrictTo` middleware).
 */
const changeUserRole = async (targetUserId, newRole) => {
  if (!Object.values(ROLES).includes(newRole)) {
    throw ApiError.badRequest(`Role must be one of: ${Object.values(ROLES).join(', ')}`);
  }

  const user = await User.findById(targetUserId);
  if (!user) throw ApiError.notFound('User not found');

  const oldRole = user.role;
  if (oldRole === newRole) return user;

  user.role = newRole;
  await user.save();

  sendEmail({
    to: user.email,
    subject: 'Your account role has changed',
    html: roleChangedTemplate(user.name, oldRole, newRole),
  }).catch((error) => {
    logger.error(`Failed to send role-change email to ${user.email}: ${error.message}`);
  });

  return user;
};

const deactivateAccount = async (id) => {
  const user = await User.findByIdAndUpdate(id, { isActive: false }, { new: true });
  if (!user) throw ApiError.notFound('User not found');
  return user;
};

module.exports = {
  getUserById,
  updateProfile,
  searchUsersByEmail,
  listUsers,
  changeUserRole,
  deactivateAccount,
};
