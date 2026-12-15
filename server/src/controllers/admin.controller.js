import User from '../models/User.js';
import Vehicle from '../models/Vehicle.js';
import Order from '../models/Order.js';
import Booking from '../models/Booking.js';
import ServiceRecord from '../models/ServiceRecord.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * GET /api/admin/stats — dashboard aggregates:
 * counts, revenue, order/booking breakdowns, recent activity.
 */
export const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    usersTotal,
    customers,
    mechanics,
    admins,
    vehiclesTotal,
    vehiclesPublished,
    ordersTotal,
    bookingsTotal,
    serviceRecordsTotal,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'mechanic' }),
    User.countDocuments({ role: 'admin' }),
    Vehicle.countDocuments(),
    Vehicle.countDocuments({ isPublished: true }),
    Order.countDocuments(),
    Booking.countDocuments(),
    ServiceRecord.countDocuments(),
  ]);

  const [revenueAgg, ordersByStatus, bookingsByStatus, recentOrders, recentBookings] =
    await Promise.all([
      Order.aggregate([
        { $match: { status: { $in: ['paid', 'processing', 'shipped', 'delivered'] } } },
        { $group: { _id: null, revenue: { $sum: '$totalAmount' } } },
      ]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Order.find().populate('user', 'name').sort('-createdAt').limit(5),
      Booking.find()
        .populate('user', 'name')
        .populate('service', 'name')
        .sort('-createdAt')
        .limit(5),
    ]);

  return ApiResponse.ok(
    res,
    {
      counts: {
        users: { total: usersTotal, customers, mechanics, admins },
        vehicles: { total: vehiclesTotal, published: vehiclesPublished },
        orders: ordersTotal,
        bookings: bookingsTotal,
        serviceRecords: serviceRecordsTotal,
      },
      revenue: revenueAgg[0]?.revenue || 0,
      ordersByStatus: Object.fromEntries(ordersByStatus.map((o) => [o._id, o.count])),
      bookingsByStatus: Object.fromEntries(bookingsByStatus.map((b) => [b._id, b.count])),
      recentOrders,
      recentBookings,
    },
    'Dashboard stats fetched'
  );
});
