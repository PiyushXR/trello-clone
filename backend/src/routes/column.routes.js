const express = require('express');
const columnController = require('../controllers/column.controller');
const { authenticate } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const {
  createColumnSchema,
  updateColumnSchema,
  columnIdParamSchema,
  reorderColumnsSchema,
} = require('../validators/column.validator');

const router = express.Router();

router.use(authenticate);

router.route('/').post(validate(createColumnSchema), columnController.createColumn);

router.get('/board/:boardId', columnController.getBoardColumns);
router.patch('/reorder', validate(reorderColumnsSchema), columnController.reorderColumns);

router
  .route('/:id')
  .patch(validate(updateColumnSchema), columnController.updateColumn)
  .delete(validate(columnIdParamSchema), columnController.deleteColumn);

module.exports = router;
