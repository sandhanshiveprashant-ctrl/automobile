import Vehicle from '../models/Vehicle.js';
import Brand from '../models/Brand.js';
import Category from '../models/Category.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { uploadBuffer } from '../config/cloudinary.js';

const SORTS = {
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  newest: { createdAt: -1 },
  year_desc: { year: -1 },
};

/** GET /api/vehicles — store listing with search / filter / pagination. */
export const getVehicles = asyncHandler(async (req, res) => {
  const { search, brand, category, fuelType, transmission, minPrice, maxPrice, sort, page, limit } =
    req.query;

  const filter = { isPublished: true };
  if (search) filter.$text = { $search: search };
  if (brand) filter.brand = brand;
  if (category) filter.category = category;
  if (fuelType) filter.fuelType = fuelType;
  if (transmission) filter.transmission = transmission;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const [vehicles, total] = await Promise.all([
    Vehicle.find(filter)
      .populate('brand', 'name slug')
      .populate('category', 'name slug')
      .sort(SORTS[sort] || SORTS.newest)
      .skip((page - 1) * limit)
      .limit(limit),
    Vehicle.countDocuments(filter),
  ]);

  return ApiResponse.ok(
    res,
    { vehicles, total, page: Number(page), pages: Math.ceil(total / limit) },
    'Vehicles fetched'
  );
});

/** GET /api/vehicles/brands — filter sidebar data. */
export const getBrands = asyncHandler(async (req, res) => {
  const brands = await Brand.find().sort('name');
  return ApiResponse.ok(res, { brands }, 'Brands fetched');
});

/** GET /api/vehicles/categories */
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort('name');
  return ApiResponse.ok(res, { categories }, 'Categories fetched');
});

/** GET /api/vehicles/:id */
export const getVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findById(req.params.id)
    .populate('brand', 'name slug')
    .populate('category', 'name slug');
  if (!vehicle || !vehicle.isPublished) throw ApiError.notFound('Vehicle not found');
  return ApiResponse.ok(res, { vehicle }, 'Vehicle fetched');
});

/** POST /api/vehicles — admin. Accepts multipart image upload as `image`. */
export const createVehicle = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (payload.specs && typeof payload.specs === 'string') {
    try {
      payload.specs = JSON.parse(payload.specs);
    } catch {
      throw ApiError.badRequest('Invalid specs JSON');
    }
  }
  if (req.file) payload.images = [await uploadBuffer(req.file.buffer, 'vehicles')];

  const vehicle = await Vehicle.create(payload);
  return ApiResponse.created(res, { vehicle }, 'Vehicle created');
});

/** PUT /api/vehicles/:id — admin. */
export const updateVehicle = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (payload.specs && typeof payload.specs === 'string') {
    try {
      payload.specs = JSON.parse(payload.specs);
    } catch {
      throw ApiError.badRequest('Invalid specs JSON');
    }
  }
  if (req.file) payload.images = [await uploadBuffer(req.file.buffer, 'vehicles')];

  const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });
  if (!vehicle) throw ApiError.notFound('Vehicle not found');
  return ApiResponse.ok(res, { vehicle }, 'Vehicle updated');
});

/** DELETE /api/vehicles/:id — admin. */
export const deleteVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
  if (!vehicle) throw ApiError.notFound('Vehicle not found');
  return ApiResponse.ok(res, null, 'Vehicle deleted');
});

/** POST /api/vehicles/brands — admin. */
export const createBrand = asyncHandler(async (req, res) => {
  const brand = await Brand.create(req.body);
  return ApiResponse.created(res, { brand }, 'Brand created');
});

/** POST /api/vehicles/categories — admin. */
export const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  return ApiResponse.created(res, { category }, 'Category created');
});
