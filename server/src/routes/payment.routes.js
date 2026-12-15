import { Router } from 'express';
import Joi from 'joi';
import {
  confirmServiceQrPayment,
  generateServiceQrPayment,
  getPaymentForBooking,
  getServiceQrPayment,
} from '../controllers/payment.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import validate from '../middleware/validate.middleware.js';
import { objectId } from '../validators/auth.validator.js';

const router = Router();

const serviceQrGenerateSchema = Joi.object({
  serviceId: objectId,
  bookingId: objectId,
}).xor('serviceId', 'bookingId');

const serviceQrConfirmSchema = Joi.object({
  utr: Joi.string().trim().min(4).max(50).allow('', null),
});

router.post(
  '/qr/service/generate',
  protect,
  validate({ body: serviceQrGenerateSchema }),
  generateServiceQrPayment
);

router.get(
  '/qr/service/:paymentId',
  protect,
  validate({ params: Joi.object({ paymentId: objectId.required() }) }),
  getServiceQrPayment
);

router.post(
  '/qr/service/:paymentId/confirm',
  protect,
  validate({
    params: Joi.object({ paymentId: objectId.required() }),
    body: serviceQrConfirmSchema,
  }),
  confirmServiceQrPayment
);

router.get(
  '/booking/:bookingId',
  protect,
  validate({ params: Joi.object({ bookingId: objectId.required() }) }),
  getPaymentForBooking
);

export default router;
