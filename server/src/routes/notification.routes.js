import { Router } from 'express';
import {
  getMyNotifications,
  markRead,
  markAllRead,
} from '../controllers/notification.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import validate from '../middleware/validate.middleware.js';
import { idParamSchema } from '../validators/vehicle.validator.js';

const router = Router();

router.use(protect);

router.get('/', getMyNotifications);
router.patch('/read-all', markAllRead);
router.patch('/:id/read', validate({ params: idParamSchema }), markRead);

export default router;
