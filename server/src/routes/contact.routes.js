import { Router } from 'express';
import Joi from 'joi';
import validate from '../middleware/validate.middleware.js';
import { submitContactMessage } from '../controllers/contact.controller.js';

const router = Router();

const contactSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).required(),
  phone: Joi.string().trim().pattern(/^[0-9+\-\s]{7,20}$/).required().messages({
    'string.pattern.base': 'Enter a valid mobile number',
  }),
  email: Joi.string().trim().email({ tlds: { allow: false } }).allow('', null),
  topic: Joi.string().trim().min(2).max(80).default('Vehicle Inquiry'),
  message: Joi.string().trim().min(5).max(2000).required(),
});

router.post('/', validate({ body: contactSchema }), submitContactMessage);

export default router;

