const Column = require('../models/Column');
const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const { getBoardAndAuthorize } = require('./board.service');

const getColumnAndAuthorize = async (columnId, userId) => {
  const column = await Column.findById(columnId);
  if (!column) throw ApiError.notFound('Column not found');

  await getBoardAndAuthorize(column.boardId, userId);

  return column;
};

const createColumn = async (userId, { title, boardId, order }) => {
  await getBoardAndAuthorize(boardId, userId);

  let columnOrder = order;
  if (columnOrder === undefined) {
    const lastColumn = await Column.findOne({ boardId }).sort({ order: -1 }).select('order').lean();
    columnOrder = lastColumn ? lastColumn.order + 1 : 0;
  }

  const column = await Column.create({ title, boardId, order: columnOrder });
  return column;
};

const getBoardColumns = async (boardId, userId) => {
  await getBoardAndAuthorize(boardId, userId);
  return Column.find({ boardId }).sort({ order: 1 }).lean();
};

const updateColumn = async (columnId, userId, updates) => {
  await getColumnAndAuthorize(columnId, userId);

  const allowedFields = ['title', 'order'];
  const sanitized = {};
  allowedFields.forEach((field) => {
    if (updates[field] !== undefined) sanitized[field] = updates[field];
  });

  const column = await Column.findByIdAndUpdate(columnId, sanitized, {
    new: true,
    runValidators: true,
  });

  return column;
};

const deleteColumn = async (columnId, userId) => {
  const column = await getColumnAndAuthorize(columnId, userId);

  await Task.deleteMany({ columnId });
  await column.deleteOne();

  return column;
};

/**
 * Bulk-updates the `order` field for a list of columns, used after
 * a drag-and-drop reorder on the frontend.
 */
const reorderColumns = async (userId, { boardId, orderedColumnIds }) => {
  await getBoardAndAuthorize(boardId, userId);

  const bulkOps = orderedColumnIds.map((columnId, index) => ({
    updateOne: {
      filter: { _id: columnId, boardId },
      update: { $set: { order: index } },
    },
  }));

  await Column.bulkWrite(bulkOps);

  return Column.find({ boardId }).sort({ order: 1 }).lean();
};

module.exports = {
  getColumnAndAuthorize,
  createColumn,
  getBoardColumns,
  updateColumn,
  deleteColumn,
  reorderColumns,
};
