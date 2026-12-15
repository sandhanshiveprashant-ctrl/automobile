import { Router } from 'express';
import { getDashboardStats } from '../controllers/admin.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = Router();

router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);

export default router;
