import { Router } from 'express';
import {
  getMechanics,
  getMySchedule,
  assignMechanic,
  updateBookingStatus,
  completeService,
  getServiceRecords,
  getMyServiceRecords,
} from '../controllers/mechanic.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import validate from '../middleware/validate.middleware.js';
import {
  idParamSchema,
  assignMechanicSchema,
  bookingStatusSchema,
  completeServiceSchema,
} from '../validators/booking.validator.js';

const router = Router();

router.use(protect);

// staff roster (admin assignment dropdowns)
router.get('/', authorize('admin'), getMechanics);
router.get('/schedule', authorize('mechanic', 'admin'), getMySchedule);
router.get('/records/mine', getMyServiceRecords);
router.get('/records', authorize('admin'), getServiceRecords);

// admin: staff assignment
router.patch('/assign', authorize('admin'), validate({ body: assignMechanicSchema }), assignMechanic);

// mechanic / admin: work updates
router.patch(
  '/bookings/:id/status',
  authorize('mechanic', 'admin'),
  validate({ params: idParamSchema, body: bookingStatusSchema }),
  updateBookingStatus
);
router.post(
  '/bookings/:id/complete',
  authorize('mechanic', 'admin'),
  validate({ params: idParamSchema, body: completeServiceSchema }),
  completeService
);

export default router;
