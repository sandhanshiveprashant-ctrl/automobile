import { Router } from 'express';
import Joi from 'joi';
import {
  getServices,
  getService,
  createService,
  updateService,
  deleteService,
} from '../controllers/service.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { uploadSingle } from '../middleware/upload.middleware.js';
import validate from '../middleware/validate.middleware.js';
import { idParamSchema } from '../validators/vehicle.validator.js';

const serviceBody = Joi.object({
  name: Joi.string().min(2).max(80).required(),
  description: Joi.string().max(2000).allow('', null),
  priceEstimate: Joi.number().min(0).required(),
  durationMins: Joi.number().min(15).max(480),
  image: Joi.string().uri().allow('', null),
  isActive: Joi.boolean(),
});

const router = Router();

// public catalog
router.get('/', getServices);
router.get('/:id', validate({ params: idParamSchema }), getService);

// admin CRUD
router.post(
  '/',
  protect,
  authorize('admin'),
  uploadSingle('image'),
  validate({ body: serviceBody }),
  createService
);
router.put(
  '/:id',
  protect,
  authorize('admin'),
  uploadSingle('image'),
  validate({ params: idParamSchema, body: serviceBody.optional() }),
  updateService
);
router.delete('/:id', protect, authorize('admin'), validate({ params: idParamSchema }), deleteService);

export default router;
