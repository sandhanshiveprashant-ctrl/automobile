import { Router } from 'express';
import {
  getUsers,
  getUserById,
  updateProfile,
  updateUserRole,
  updateUserStatus,
} from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import validate from '../middleware/validate.middleware.js';
import {
  updateProfileSchema,
  userIdParamSchema,
  roleSchema,
} from '../validators/auth.validator.js';

const router = Router();

router.use(protect);

router.patch('/me', validate({ body: updateProfileSchema }), updateProfile);

// admin only
router.get('/', authorize('admin'), getUsers);
router.get('/:id', authorize('admin'), validate({ params: userIdParamSchema }), getUserById);
router.patch(
  '/:id/role',
  authorize('admin'),
  validate({ params: userIdParamSchema, body: roleSchema }),
  updateUserRole
);
router.patch(
  '/:id/status',
  authorize('admin'),
  validate({ params: userIdParamSchema }),
  updateUserStatus
);

export default router;
