import Service from '../models/Service.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { uploadBuffer } from '../config/cloudinary.js';

/** GET /api/services — garage service catalog. */
export const getServices = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.q) filter.name = { $regex: req.query.q, $options: 'i' };

  const services = await Service.find(filter).sort('name');
  return ApiResponse.ok(res, { services }, 'Services fetched');
});

/** GET /api/services/:id */
export const getService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service || !service.isActive) throw ApiError.notFound('Service not found');
  return ApiResponse.ok(res, { service }, 'Service fetched');
});

/** POST /api/services — admin (catalog maintenance). */
export const createService = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (req.file) payload.image = await uploadBuffer(req.file.buffer, 'services');

  const service = await Service.create(payload);
  return ApiResponse.created(res, { service }, 'Service created');
});

/** PUT /api/services/:id — admin. */
export const updateService = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (req.file) payload.image = await uploadBuffer(req.file.buffer, 'services');

  const service = await Service.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });
  if (!service) throw ApiError.notFound('Service not found');
  return ApiResponse.ok(res, { service }, 'Service updated');
});

/** DELETE /api/services/:id — admin (soft delete: isActive=false). */
export const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!service) throw ApiError.notFound('Service not found');
  return ApiResponse.ok(res, { service }, 'Service deactivated');
});
