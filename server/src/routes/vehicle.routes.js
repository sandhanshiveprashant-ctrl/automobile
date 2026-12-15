import { Router } from 'express';
import {
  getVehicles,
  getVehicle,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  getBrands,
  getCategories,
  createBrand,
  createCategory,
} from '../controllers/vehicle.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { uploadSingle } from '../middleware/upload.middleware.js';
import validate from '../middleware/validate.middleware.js';
import {
  createVehicleSchema,
  updateVehicleSchema,
  vehicleQuerySchema,
  idParamSchema,
  brandSchema,
  categorySchema,
} from '../validators/vehicle.validator.js';

const router = Router();

// public catalog
router.get('/', validate({ query: vehicleQuerySchema }), getVehicles);
router.get('/brands', getBrands);
router.get('/categories', getCategories);
router.get('/:id', validate({ params: idParamSchema }), getVehicle);

// admin CRUD
router.post(
  '/',
  protect,
  authorize('admin'),
  uploadSingle('image'),
  validate({ body: createVehicleSchema }),
  createVehicle
);
router.put(
  '/:id',
  protect,
  authorize('admin'),
  uploadSingle('image'),
  validate({ params: idParamSchema, body: updateVehicleSchema }),
  updateVehicle
);
router.delete('/:id', protect, authorize('admin'), validate({ params: idParamSchema }), deleteVehicle);
router.post('/brands', protect, authorize('admin'), validate({ body: brandSchema }), createBrand);
router.post('/categories', protect, authorize('admin'), validate({ body: categorySchema }), createCategory);

export default router;
