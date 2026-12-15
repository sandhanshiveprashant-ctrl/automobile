import Joi from 'joi';

const objectId = Joi.string().regex(/^[0-9a-fA-F]{24}$/, 'valid mongo id');

/**
 * Auth schemas. Public registration is always `customer` —
 * admin promotes staff via /api/users/:id/role.
 */
export const registerSchema = Joi.object({
  name: Joi.string().min(2).max(80).required(),
  email: Joi.string().email({ tlds: { allow: false } }).required(),
  password: Joi.string().min(6).max(72).required(),
  phone: Joi.string().pattern(/^[0-9+\-\s]{7,15}$/).optional(),
});

export const loginSchema = Joi.object({
  email: Joi.string().email({ tlds: { allow: false } }).required(),
  password: Joi.string().required(),
});

export const googleLoginSchema = Joi.object({
  credential: Joi.string().required(),
});

export const updateProfileSchema = Joi.object({
  name: Joi.string().min(2).max(80).optional(),
  phone: Joi.string().pattern(/^[0-9+\-\s]{7,15}$/).optional(),
  avatar: Joi.string().uri().optional(),
});

export const userIdParamSchema = Joi.object({ id: objectId.required() });

export const roleSchema = Joi.object({
  role: Joi.string().valid('customer', 'mechanic', 'admin').required(),
});

export { objectId };
