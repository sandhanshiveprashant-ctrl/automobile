import { Router } from 'express';
import {
  getMyCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
} from '../controllers/cart.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect);

router.get('/', getMyCart);
router.post('/items', addItem);
router.patch('/items/:vehicleId', updateItem);
router.delete('/items/:vehicleId', removeItem);
router.delete('/', clearCart);

export default router;
