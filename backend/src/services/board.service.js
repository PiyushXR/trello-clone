const Board = require('../models/Board');
const Column = require('../models/Column');
const Task = require('../models/Task');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');
const { getWorkspaceAndAuthorize } = require('./workspace.service');

/**
 * Ensures the user has access to the board (must be a workspace member
 * or an explicit board member).
 */
const getBoardAndAuthorize = async (boardId, userId) => {
  const board = await Board.findById(boardId);
  if (!board) throw ApiError.notFound('Board not found');

  await getWorkspaceAndAuthorize(board.workspaceId, userId);

  return board;
};

const createBoard = async (userId, { title, description, workspaceId, background }) => {
  await getWorkspaceAndAuthorize(workspaceId, userId);

  const board = await Board.create({
    title,
    description,
    workspaceId,
    background,
    createdBy: userId,
    members: [userId],
  });

  // Seed default columns (To Do / In Progress / Done) for a good UX out of the box
  const defaultColumns = ['To Do', 'In Progress', 'Done'].map((colTitle, index) => ({
    title: colTitle,
    boardId: board._id,
    order: index,
  }));
  await Column.insertMany(defaultColumns);

  return board;
};

/**
 * Lists boards in a workspace with optional title search, background/
 * archived filtering, sorting, and pagination.
 */
const getWorkspaceBoards = async (workspaceId, userId, queryParams = {}) => {
  await getWorkspaceAndAuthorize(workspaceId, userId);

  const {
    search,
    sortBy = 'createdAt',
    order = 'desc',
    page = 1,
    limit = env.PAGINATION_DEFAULT_LIMIT,
  } = queryParams;

  const filter = { workspaceId, isArchived: false };
  if (search) {
    filter.title = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  }

  const allowedSortFields = ['createdAt', 'title'];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const sortDirection = order === 'asc' ? 1 : -1;

  const safeLimit = Math.min(Number(limit) || env.PAGINATION_DEFAULT_LIMIT, env.PAGINATION_MAX_LIMIT);
  const safePage = Math.max(Number(page) || 1, 1);
  const skip = (safePage - 1) * safeLimit;

  const [boards, total] = await Promise.all([
    Board.find(filter)
      .sort({ [sortField]: sortDirection })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Board.countDocuments(filter),
  ]);

  return {
    boards,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      pages: Math.ceil(total / safeLimit) || 1,
    },
  };
};

const getBoardById = async (boardId, userId) => {
  const board = await getBoardAndAuthorize(boardId, userId);
  return board.populate('members', 'name email avatar');
};

const getBoardFullDetails = async (boardId, userId) => {
  const board = await getBoardAndAuthorize(boardId, userId);

  const columns = await Column.find({ boardId }).sort({ order: 1 }).lean();
  const tasks = await Task.find({ boardId })
    .sort({ order: 1 })
    .populate('assignedTo', 'name email avatar')
    .lean();

  const columnsWithTasks = columns.map((column) => ({
    ...column,
    tasks: tasks.filter((task) => task.columnId.toString() === column._id.toString()),
  }));

  return {
    board: board.toObject ? board.toObject() : board,
    columns: columnsWithTasks,
  };
};

const updateBoard = async (boardId, userId, updates) => {
  await getBoardAndAuthorize(boardId, userId);

  const allowedFields = ['title', 'description', 'background', 'isArchived'];
  const sanitized = {};
  allowedFields.forEach((field) => {
    if (updates[field] !== undefined) sanitized[field] = updates[field];
  });

  const board = await Board.findByIdAndUpdate(boardId, sanitized, {
    new: true,
    runValidators: true,
  });

  return board;
};

const deleteBoard = async (boardId, userId) => {
  const board = await getBoardAndAuthorize(boardId, userId);

  if (board.createdBy.toString() !== userId.toString()) {
    throw ApiError.forbidden('Only the board creator can delete the board');
  }

  const columns = await Column.find({ boardId }).select('_id');
  const columnIds = columns.map((c) => c._id);

  await Task.deleteMany({ boardId });
  await Column.deleteMany({ boardId });
  await board.deleteOne();

  return columnIds;
};

const addBoardMember = async (boardId, userId, email) => {
  const board = await getBoardAndAuthorize(boardId, userId);

  const userToAdd = await User.findOne({ email }).select('_id').lean();
  if (!userToAdd) throw ApiError.notFound('No user found with this email');

  if (board.members.some((m) => m.toString() === userToAdd._id.toString())) {
    throw ApiError.conflict('User is already a board member');
  }

  board.members.push(userToAdd._id);
  await board.save();

  return board.populate('members', 'name email avatar');
};

module.exports = {
  getBoardAndAuthorize,
  createBoard,
  getWorkspaceBoards,
  getBoardById,
  getBoardFullDetails,
  updateBoard,
  deleteBoard,
  addBoardMember,
};
