const express = require('express');
const boardController = require('../controllers/board.controller');
const { authenticate } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const {
  createBoardSchema,
  updateBoardSchema,
  boardIdParamSchema,
  addBoardMemberSchema,
  listBoardsQuerySchema,
} = require('../validators/board.validator');

const router = express.Router();

router.use(authenticate);

router
  .route('/')
  .post(validate(createBoardSchema), boardController.createBoard);

router.get(
  '/workspace/:workspaceId',
  validate(listBoardsQuerySchema),
  boardController.getWorkspaceBoards
);

router
  .route('/:id')
  .get(validate(boardIdParamSchema), boardController.getBoard)
  .patch(validate(updateBoardSchema), boardController.updateBoard)
  .delete(validate(boardIdParamSchema), boardController.deleteBoard);

router.get('/:id/full', validate(boardIdParamSchema), boardController.getBoardFullDetails);
router.post('/:id/members', validate(addBoardMemberSchema), boardController.addBoardMember);

module.exports = router;
