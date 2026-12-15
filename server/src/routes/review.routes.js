import { Router } from 'express';
import Joi from 'joi';
import {
  getReviews,
  createReview,
  updateReview,
  deleteReview,
} from '../controllers/review.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import validate from '../middleware/validate.middleware.js';
import { objectId } from '../validators/auth.validator.js';
import { idParamSchema } from '../validators/vehicle.validator.js';

const router = Router();

// public list
router.get(
  '/',
  validate({
    query: Joi.object({
      targetType: Joi.string().valid('vehicle', 'service').required(),
      targetId: objectId.required(),
    }),
  }),
  getReviews
);

router.use(protect);

router.post(
  '/',
  validate({
    body: Joi.object({
      targetType: Joi.string().valid('vehicle', 'service').required(),
      targetId: objectId.required(),
      rating: Joi.number().min(1).max(5).required(),
      comment: Joi.string().max(1000).allow('', null),
    }),
  }),
  createReview
);
router.patch(
  '/:id',
  validate({
    params: idParamSchema,
    body: Joi.object({
      rating: Joi.number().min(1).max(5),
      comment: Joi.string().max(1000).allow('', null),
    }),
  }),
  updateReview
);
router.delete('/:id', authorize('customer', 'mechanic', 'admin'), validate({ params: idParamSchema }), deleteReview);

export default router;
