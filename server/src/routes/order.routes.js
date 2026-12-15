import { Router } from 'express';
import {
  placeOrder,
  getMyOrders,
  getOrder,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/order.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import validate from '../middleware/validate.middleware.js';
import { idParamSchema } from '../validators/vehicle.validator.js';
import Joi from 'joi';

const orderStatusSchema = Joi.object({
  status: Joi.string()
    .valid('pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled')
    .required(),
});

const router = Router();

router.use(protect);

// customer flow
router.post('/', placeOrder);
router.get('/', getMyOrders);
router.get('/admin/all', authorize('admin'), getAllOrders);
router.get('/:id', validate({ params: idParamSchema }), getOrder);
router.patch('/:id/cancel', validate({ params: idParamSchema }), cancelOrder);
router.patch(
  '/:id/status',
  authorize('admin'),
  validate({ params: idParamSchema, body: orderStatusSchema }),
  updateOrderStatus
);

export default router;
