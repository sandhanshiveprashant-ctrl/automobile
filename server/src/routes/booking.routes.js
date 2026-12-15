import { Router } from 'express';
import {
  getSlots,
  createBooking,
  getMyBookings,
  getBooking,
  cancelMyBooking,
  getAllBookings,
} from '../controllers/booking.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import validate from '../middleware/validate.middleware.js';
import {
  createBookingSchema,
  slotsQuerySchema,
  bookingQuerySchema,
  idParamSchema,
} from '../validators/booking.validator.js';

const router = Router();

// availability is public (browse before login)
router.get('/slots', validate({ query: slotsQuerySchema }), getSlots);

router.use(protect);

// customer flow
router.post('/', validate({ body: createBookingSchema }), createBooking);
router.get('/', validate({ query: bookingQuerySchema }), getMyBookings);
router.get('/admin/all', authorize('admin'), validate({ query: bookingQuerySchema }), getAllBookings);
router.get('/:id', validate({ params: idParamSchema }), getBooking);
router.patch('/:id/cancel', validate({ params: idParamSchema }), cancelMyBooking);

export default router;
