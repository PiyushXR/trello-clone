const express = require('express');
const taskController = require('../controllers/task.controller');
const { authenticate } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const {
  createTaskSchema,
  updateTaskSchema,
  taskIdParamSchema,
  moveTaskSchema,
  addCommentSchema,
  reorderTasksSchema,
  searchBoardTasksSchema,
} = require('../validators/task.validator');

const router = express.Router();

router.use(authenticate);

router.route('/').post(validate(createTaskSchema), taskController.createTask);

router.get('/column/:columnId', taskController.getColumnTasks);
router.get(
  '/board/:boardId/search',
  validate(searchBoardTasksSchema),
  taskController.searchBoardTasks
);
router.patch('/reorder', validate(reorderTasksSchema), taskController.reorderTasks);

router
  .route('/:id')
  .get(validate(taskIdParamSchema), taskController.getTask)
  .patch(validate(updateTaskSchema), taskController.updateTask)
  .delete(validate(taskIdParamSchema), taskController.deleteTask);

router.patch('/:id/move', validate(moveTaskSchema), taskController.moveTask);

router.post('/:id/comments', validate(addCommentSchema), taskController.addComment);
router.delete('/:id/comments/:commentId', taskController.deleteComment);

module.exports = router;
