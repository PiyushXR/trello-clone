const express = require('express');
const workspaceController = require('../controllers/workspace.controller');
const { authenticate } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const {
  createWorkspaceSchema,
  updateWorkspaceSchema,
  workspaceIdParamSchema,
  addMemberSchema,
  removeMemberSchema,
  listWorkspacesQuerySchema,
} = require('../validators/workspace.validator');

const router = express.Router();

router.use(authenticate);

router
  .route('/')
  .post(validate(createWorkspaceSchema), workspaceController.createWorkspace)
  .get(validate(listWorkspacesQuerySchema), workspaceController.getMyWorkspaces);

router
  .route('/:id')
  .get(validate(workspaceIdParamSchema), workspaceController.getWorkspace)
  .patch(validate(updateWorkspaceSchema), workspaceController.updateWorkspace)
  .delete(validate(workspaceIdParamSchema), workspaceController.deleteWorkspace);

router.post('/:id/members', validate(addMemberSchema), workspaceController.addMember);
router.delete(
  '/:id/members/:memberId',
  validate(removeMemberSchema),
  workspaceController.removeMember
);

module.exports = router;
