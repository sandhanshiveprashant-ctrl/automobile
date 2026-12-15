import Joi from 'joi';
import { objectId } from './auth.validator.js';

/** Vehicle store schemas (CRUD + search / filter query). */
export const createVehicleSchema = Joi.object({
  brand: objectId.required(),
  category: objectId.required(),
  title: Joi.string().min(2).max(160).required(),
  description: Joi.string().max(5000).allow('', null),
  price: Joi.number().min(0).required(),
  year: Joi.number().min(1950).max(2100),
  mileage: Joi.number().min(0),
  fuelType: Joi.string().valid('petrol', 'diesel', 'electric', 'hybrid', 'cng'),
  transmission: Joi.string().valid('manual', 'automatic'),
  images: Joi.array().items(Joi.string().uri()).max(10),
  stock: Joi.number().min(0),
  specs: Joi.alternatives().try(
    Joi.object().pattern(Joi.string(), Joi.string()),
    Joi.string() // multipart form sends it as a JSON string (parsed in the controller)
  ),
  isPublished: Joi.boolean(),
});

export const updateVehicleSchema = createVehicleSchema.fork(
  ['brand', 'category', 'title', 'price'],
  (s) => s.optional()
);

export const vehicleQuerySchema = Joi.object({
  search: Joi.string().allow(''),
  brand: objectId,
  category: objectId,
  fuelType: Joi.string().valid('petrol', 'diesel', 'electric', 'hybrid', 'cng'),
  transmission: Joi.string().valid('manual', 'automatic'),
  minPrice: Joi.number().min(0),
  maxPrice: Joi.number().min(0),
  sort: Joi.string().valid('price_asc', 'price_desc', 'newest', 'year_desc').default('newest'),
  page: Joi.number().min(1).default(1),
  limit: Joi.number().min(1).max(50).default(12),
});

export const idParamSchema = Joi.object({ id: objectId.required() });

export const brandSchema = Joi.object({
  name: Joi.string().min(2).max(60).required(),
  logo: Joi.string().uri().allow('', null),
});

export const categorySchema = Joi.object({
  name: Joi.string().min(2).max(60).required(),
  description: Joi.string().max(500).allow('', null),
});
