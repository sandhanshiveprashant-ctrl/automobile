import Cart from '../models/Cart.js';
import Vehicle from '../models/Vehicle.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

const populatedCart = (userId) =>
  Cart.findOne({ user: userId }).populate('items.vehicle', 'title price images stock');

/** GET /api/cart — get (or lazily create) my cart. */
export const getMyCart = asyncHandler(async (req, res) => {
  let cart = await populatedCart(req.user._id);
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
  return ApiResponse.ok(res, { cart }, 'Cart fetched');
});

/** POST /api/cart/items — { vehicleId, qty }. */
export const addItem = asyncHandler(async (req, res) => {
  const { vehicleId, qty = 1 } = req.body;

  const vehicle = await Vehicle.findById(vehicleId);
  if (!vehicle || !vehicle.isPublished) throw ApiError.notFound('Vehicle not found');
  if (vehicle.stock < qty) throw ApiError.badRequest('Not enough stock');

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

  const existing = cart.items.find((i) => String(i.vehicle) === String(vehicleId));
  if (existing) existing.qty += qty;
  else cart.items.push({ vehicle: vehicle._id, qty, price: vehicle.price });

  await cart.save();
  return ApiResponse.ok(res, { cart: await populatedCart(req.user._id) }, 'Item added to cart');
});

/** PATCH /api/cart/items/:vehicleId — { qty }. */
export const updateItem = asyncHandler(async (req, res) => {
  const { qty } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw ApiError.notFound('Cart not found');

  const item = cart.items.find((i) => String(i.vehicle) === String(req.params.vehicleId));
  if (!item) throw ApiError.notFound('Item not in cart');

  if (qty <= 0) cart.items = cart.items.filter((i) => String(i.vehicle) !== String(req.params.vehicleId));
  else item.qty = qty;

  await cart.save();
  return ApiResponse.ok(res, { cart: await populatedCart(req.user._id) }, 'Cart updated');
});

/** DELETE /api/cart/items/:vehicleId */
export const removeItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw ApiError.notFound('Cart not found');

  cart.items = cart.items.filter((i) => String(i.vehicle) !== String(req.params.vehicleId));
  await cart.save();
  return ApiResponse.ok(res, { cart: await populatedCart(req.user._id) }, 'Item removed');
});

/** DELETE /api/cart */
export const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id },
    { items: [] },
    { new: true }
  );
  return ApiResponse.ok(res, { cart }, 'Cart cleared');
});
