import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Vehicle from '../models/Vehicle.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendAdminNewOrderEmail, sendOrderConfirmation } from '../services/email.service.js';
import { notifyNewOrder } from '../services/notification.service.js';
import logger from '../utils/logger.js';

/**
 * POST /api/orders — place an order from the current cart.
 */
export const placeOrder = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.vehicle', 'title price stock');
  if (!cart || cart.items.length === 0) throw ApiError.badRequest('Cart is empty');

  for (const item of cart.items) {
    if (!item.vehicle) throw ApiError.badRequest('A cart item no longer exists');
    if (item.vehicle.stock < item.qty) throw ApiError.badRequest(`"${item.vehicle.title}" is out of stock`);
  }

  const items = cart.items.map((i) => ({
    vehicle: i.vehicle._id,
    title: i.vehicle.title,
    price: i.price,
    qty: i.qty,
  }));
  const totalAmount = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  const order = await Order.create({
    user: req.user._id,
    items,
    totalAmount,
    shippingAddress: req.body.shippingAddress || {},
    notes: req.body.notes,
    status: 'pending',
  });

  // decrement stock + empty the cart
  await Promise.all(
    items.map((i) => Vehicle.findByIdAndUpdate(i.vehicle, { $inc: { stock: -i.qty } }))
  );
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });

  sendOrderConfirmation(order, req.user).catch((err) =>
    logger.error('Customer order email failed:', err.message)
  );
  sendAdminNewOrderEmail(order, req.user).catch((err) =>
    logger.error('Admin order email failed:', err.message)
  );
  notifyNewOrder(order).catch(() => {});

  return ApiResponse.created(res, { order }, 'Order placed');
});

/** GET /api/orders — my orders. */
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
  return ApiResponse.ok(res, { orders }, 'Orders fetched');
});

/** GET /api/orders/:id — own order (or admin). */
export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');

  const isOwner = String(order.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') throw ApiError.forbidden('Not your order');

  return ApiResponse.ok(res, { order }, 'Order fetched');
});

/** PATCH /api/orders/:id/cancel — owner cancels while still pending/paid. */
export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');
  if (String(order.user) !== String(req.user._id)) throw ApiError.forbidden('Not your order');
  if (!['pending', 'paid'].includes(order.status)) {
    throw ApiError.badRequest(`Cannot cancel an order in status '${order.status}'`);
  }

  order.status = 'cancelled';
  await order.save();
  // return stock
  await Promise.all(
    order.items.map((i) => Vehicle.findByIdAndUpdate(i.vehicle, { $inc: { stock: i.qty } }))
  );
  return ApiResponse.ok(res, { order }, 'Order cancelled');
});

/** GET /api/orders/admin/all — admin: every order. */
export const getAllOrders = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const [orders, total] = await Promise.all([
    Order.find(filter).populate('user', 'name email').sort('-createdAt').skip((page - 1) * limit).limit(limit),
    Order.countDocuments(filter),
  ]);
  return ApiResponse.ok(res, { orders, total, page, pages: Math.ceil(total / limit) }, 'All orders fetched');
});

/** PATCH /api/orders/:id/status — admin: fulfillment updates. */
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!order) throw ApiError.notFound('Order not found');
  return ApiResponse.ok(res, { order }, `Order marked '${order.status}'`);
});
