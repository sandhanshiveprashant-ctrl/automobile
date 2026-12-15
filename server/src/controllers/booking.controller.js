import Booking from '../models/Booking.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createBookingWithSlot, dayRange, getAvailableSlots, toIsoDate } from '../services/booking.service.js';
import { sendAdminNewBookingEmail, sendBookingConfirmation } from '../services/email.service.js';
import { notifyNewBooking, notifyBookingStatus } from '../services/notification.service.js';
import logger from '../utils/logger.js';

/** GET /api/bookings/slots?date&service — slot availability for a service. */
export const getSlots = asyncHandler(async (req, res) => {
  const { date, service } = req.query;
  const isoDate = toIsoDate(date);
  const { slots, span } = await getAvailableSlots(isoDate, service);
  return ApiResponse.ok(res, { date: isoDate, service, span, slots }, 'Slots fetched');
});

/** POST /api/bookings — customer books a slot. */
export const createBooking = asyncHandler(async (req, res) => {
  const { service, date, slot, vehicle, notes } = req.body;

  const isoDate = toIsoDate(date);
  const booking = await createBookingWithSlot({
    user: req.user,
    serviceId: service,
    vehicle,
    date: isoDate,
    slot,
    notes,
  });

  sendBookingConfirmation(booking).catch((err) =>
    logger.error('Customer booking email failed:', err.message)
  );
  sendAdminNewBookingEmail(booking).catch((err) =>
    logger.error('Admin booking email failed:', err.message)
  );
  notifyNewBooking(booking).catch(() => {});

  return ApiResponse.created(res, { booking }, 'Booking created');
});

/** GET /api/bookings — my bookings (customer view). */
export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('service', 'name durationMins')
    .populate('mechanic', 'name')
    .sort({ date: -1, startTime: 1 });
  return ApiResponse.ok(res, { bookings }, 'Bookings fetched');
});

/** GET /api/bookings/:id — owner, assigned mechanic or admin. */
export const getBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('service', 'name priceEstimate durationMins')
    .populate('mechanic', 'name email')
    .populate('user', 'name email');
  if (!booking) throw ApiError.notFound('Booking not found');

  const uid = String(req.user._id);
  const allowed =
    String(booking.user?._id || booking.user) === uid ||
    String(booking.mechanic?._id || booking.mechanic) === uid ||
    req.user.role === 'admin';
  if (!allowed) throw ApiError.forbidden('Not your booking');

  return ApiResponse.ok(res, { booking }, 'Booking fetched');
});

/** PATCH /api/bookings/:id/cancel — owner cancels while pending/confirmed. */
export const cancelMyBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw ApiError.notFound('Booking not found');
  if (String(booking.user) !== String(req.user._id)) throw ApiError.forbidden('Not your booking');
  if (!['pending', 'confirmed'].includes(booking.status)) {
    throw ApiError.badRequest(`Cannot cancel a booking in status '${booking.status}'`);
  }

  booking.status = 'cancelled';
  await booking.save();
  notifyBookingStatus(booking, 'cancelled').catch(() => {});

  return ApiResponse.ok(res, { booking }, 'Booking cancelled');
});

/** GET /api/bookings/admin/all — admin: all bookings with filters. */
export const getAllBookings = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.date) {
    const { start, end } = dayRange(req.query.date);
    filter.date = { $gte: start, $lt: end };
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('user', 'name email')
      .populate('service', 'name')
      .populate('mechanic', 'name')
      .sort({ date: -1, startTime: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Booking.countDocuments(filter),
  ]);

  return ApiResponse.ok(res, { bookings, total, page, pages: Math.ceil(total / limit) }, 'All bookings fetched');
});
