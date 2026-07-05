const Workspace = require('../models/Workspace');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');
const { WORKSPACE_ROLES } = require('../constants');

/**
 * Ensures the given user is a member (or owner) of the workspace.
 * Returns the workspace document if authorized, throws otherwise.
 */
const getWorkspaceAndAuthorize = async (workspaceId, userId, requiredRoles = null) => {
  const workspace = await Workspace.findById(workspaceId);
  if (!workspace) throw ApiError.notFound('Workspace not found');

  const isOwner = workspace.owner.toString() === userId.toString();
  const member = workspace.members.find((m) => m.user.toString() === userId.toString());

  if (!isOwner && !member) {
    throw ApiError.forbidden('You are not a member of this workspace');
  }

  const effectiveRole = isOwner ? WORKSPACE_ROLES.OWNER : member.role;

  if (requiredRoles && !requiredRoles.includes(effectiveRole)) {
    throw ApiError.forbidden('You do not have sufficient permissions in this workspace');
  }

  return { workspace, effectiveRole };
};

const createWorkspace = async (ownerId, { title, description }) => {
  const workspace = await Workspace.create({
    title,
    description,
    owner: ownerId,
    members: [{ user: ownerId, role: WORKSPACE_ROLES.OWNER }],
  });
  return workspace;
};

/**
 * Lists workspaces the user belongs to (as owner or member), with
 * optional title search, sorting, and pagination for accounts that
 * belong to many workspaces.
 */
const getUserWorkspaces = async (userId, queryParams = {}) => {
  const {
    search,
    sortBy = 'createdAt',
    order = 'desc',
    page = 1,
    limit = env.PAGINATION_DEFAULT_LIMIT,
  } = queryParams;

  const filter = { $or: [{ owner: userId }, { 'members.user': userId }] };
  if (search) {
    filter.title = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  }

  const allowedSortFields = ['createdAt', 'title'];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const sortDirection = order === 'asc' ? 1 : -1;

  const safeLimit = Math.min(Number(limit) || env.PAGINATION_DEFAULT_LIMIT, env.PAGINATION_MAX_LIMIT);
  const safePage = Math.max(Number(page) || 1, 1);
  const skip = (safePage - 1) * safeLimit;

  const [workspaces, total] = await Promise.all([
    Workspace.find(filter)
      .sort({ [sortField]: sortDirection })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Workspace.countDocuments(filter),
  ]);

  return {
    workspaces,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      pages: Math.ceil(total / safeLimit) || 1,
    },
  };
};

const getWorkspaceById = async (workspaceId, userId) => {
  const { workspace } = await getWorkspaceAndAuthorize(workspaceId, userId);
  return workspace.populate('members.user', 'name email avatar');
};

const updateWorkspace = async (workspaceId, userId, updates) => {
  await getWorkspaceAndAuthorize(workspaceId, userId, [
    WORKSPACE_ROLES.OWNER,
    WORKSPACE_ROLES.ADMIN,
  ]);

  const allowedFields = ['title', 'description'];
  const sanitized = {};
  allowedFields.forEach((field) => {
    if (updates[field] !== undefined) sanitized[field] = updates[field];
  });

  const workspace = await Workspace.findByIdAndUpdate(workspaceId, sanitized, {
    new: true,
    runValidators: true,
  });

  return workspace;
};

const deleteWorkspace = async (workspaceId, userId) => {
  const { workspace } = await getWorkspaceAndAuthorize(workspaceId, userId);

  if (workspace.owner.toString() !== userId.toString()) {
    throw ApiError.forbidden('Only the workspace owner can delete the workspace');
  }

  await workspace.deleteOne();
};

const addMember = async (workspaceId, userId, { email, role }) => {
  const { workspace } = await getWorkspaceAndAuthorize(workspaceId, userId, [
    WORKSPACE_ROLES.OWNER,
    WORKSPACE_ROLES.ADMIN,
  ]);

  const userToAdd = await User.findOne({ email }).select('_id').lean();
  if (!userToAdd) throw ApiError.notFound('No user found with this email');

  const alreadyMember =
    workspace.owner.toString() === userToAdd._id.toString() ||
    workspace.members.some((m) => m.user.toString() === userToAdd._id.toString());

  if (alreadyMember) {
    throw ApiError.conflict('User is already a member of this workspace');
  }

  workspace.members.push({ user: userToAdd._id, role: role || WORKSPACE_ROLES.MEMBER });
  await workspace.save();

  return workspace.populate('members.user', 'name email avatar');
};

const removeMember = async (workspaceId, userId, memberIdToRemove) => {
  const { workspace } = await getWorkspaceAndAuthorize(workspaceId, userId, [
    WORKSPACE_ROLES.OWNER,
    WORKSPACE_ROLES.ADMIN,
  ]);

  if (workspace.owner.toString() === memberIdToRemove) {
    throw ApiError.badRequest('Cannot remove the workspace owner');
  }

  workspace.members = workspace.members.filter(
    (m) => m.user.toString() !== memberIdToRemove
  );
  await workspace.save();

  return workspace;
};

module.exports = {
  getWorkspaceAndAuthorize,
  createWorkspace,
  getUserWorkspaces,
  getWorkspaceById,
  updateWorkspace,
  deleteWorkspace,
  addMember,
  removeMember,
};
