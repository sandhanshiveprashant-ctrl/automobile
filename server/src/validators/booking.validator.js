import Joi from 'joi';
import { objectId } from './auth.validator.js';

const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** Garage booking schemas. */
export const createBookingSchema = Joi.object({
  service: objectId.required(),
  date: Joi.date().iso().required(), // the service day
  slot: Joi.string().pattern(timePattern, 'HH:mm').required(), // start time
  vehicle: Joi.object({
    plateNumber: Joi.string().min(4).max(15).required(),
    make: Joi.string().max(60).allow('', null),
    model: Joi.string().max(60).allow('', null),
  }).required(),
  notes: Joi.string().max(1000).allow('', null),
});

export const slotsQuerySchema = Joi.object({
  date: Joi.date().iso().required(),
  service: objectId.required(),
});

export const bookingQuerySchema = Joi.object({
  status: Joi.string().valid(
    'pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'
  ),
  date: Joi.date().iso(),
  page: Joi.number().min(1).default(1),
  limit: Joi.number().min(1).max(50).default(10),
});

export const idParamSchema = Joi.object({ id: objectId.required() });

export const assignMechanicSchema = Joi.object({
  bookingId: objectId.required(),
  mechanicId: objectId.required(),
});

export const bookingStatusSchema = Joi.object({
  status: Joi.string()
    .valid('confirmed', 'in_progress', 'completed', 'cancelled', 'no_show')
    .required(),
});

export const completeServiceSchema = Joi.object({
  workDone: Joi.string().min(3).max(2000).required(),
  partsUsed: Joi.array().items(Joi.string().max(80)).max(30),
  cost: Joi.number().min(0).default(0),
});

export { timePattern };
