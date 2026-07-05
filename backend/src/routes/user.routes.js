const express = require('express');
const userController = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/role.middleware');
const validate = require('../middleware/validate.middleware');
const { ROLES } = require('../constants');
const {
  updateProfileSchema,
  changeRoleSchema,
  listUsersQuerySchema,
} = require('../validators/user.validator');

const router = express.Router();

router.use(authenticate);

router.get('/me', userController.getProfile);
router.patch('/me', validate(updateProfileSchema), userController.updateProfile);
router.get('/search', userController.searchUsers);
router.delete('/me', userController.deactivateAccount);

// ------------------------------------------------------------------
// Admin-only user management
// ------------------------------------------------------------------
router.get(
  '/',
  restrictTo(ROLES.ADMIN),
  validate(listUsersQuerySchema),
  userController.listUsers
);
router.patch(
  '/:id/role',
  restrictTo(ROLES.ADMIN),
  validate(changeRoleSchema),
  userController.changeUserRole
);

module.exports = router;
