import Booking from '../models/Booking.js';
import User from '../models/User.js';
import ServiceRecord from '../models/ServiceRecord.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { notifyBookingStatus } from '../services/notification.service.js';
import { sendServiceCompleteEmail } from '../services/email.service.js';

/** GET /api/mechanics — admin: staff roster (for assignment dropdowns). */
export const getMechanics = asyncHandler(async (req, res) => {
  const mechanics = await User.find({ role: 'mechanic', isActive: true }).select('name email phone');
  return ApiResponse.ok(res, { mechanics }, 'Mechanics fetched');
});

/** GET /api/mechanics/schedule — mechanic: my assigned bookings. */
export const getMySchedule = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ mechanic: req.user._id })
    .populate('user', 'name email phone')
    .populate('service', 'name durationMins')
    .sort({ date: 1, startTime: 1 });
  return ApiResponse.ok(res, { bookings }, 'Schedule fetched');
});

/** PATCH /api/mechanics/assign — admin: staff assignment. */
export const assignMechanic = asyncHandler(async (req, res) => {
  const { bookingId, mechanicId } = req.body;

  const mechanic = await User.findOne({ _id: mechanicId, role: 'mechanic', isActive: true });
  if (!mechanic) throw ApiError.notFound('Mechanic not found');

  const booking = await Booking.findById(bookingId);
  if (!booking) throw ApiError.notFound('Booking not found');
  if (['completed', 'cancelled'].includes(booking.status)) {
    throw ApiError.badRequest(`Cannot reassign a booking in status '${booking.status}'`);
  }

  booking.mechanic = mechanic._id;
  await booking.save();
  notifyBookingStatus(booking, 'confirmed').catch(() => {});

  return ApiResponse.ok(res, { booking }, `Assigned to ${mechanic.name}`);
});

/** PATCH /api/mechanics/bookings/:id/status — mechanic/admin: update work status. */
export const updateBookingStatus = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw ApiError.notFound('Booking not found');

  const isAssigned = String(booking.mechanic) === String(req.user._id);
  if (!isAssigned && req.user.role !== 'admin') {
    throw ApiError.forbidden('Not your assignment');
  }

  booking.status = req.body.status;
  await booking.save();
  notifyBookingStatus(booking, booking.status).catch(() => {});

  return ApiResponse.ok(res, { booking }, `Booking marked '${booking.status}'`);
});

/**
 * POST /api/mechanics/bookings/:id/complete — mechanic/admin:
 * closes the booking and files the service record / invoice.
 */
export const completeService = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('user', 'name email');
  if (!booking) throw ApiError.notFound('Booking not found');

  const isAssigned = String(booking.mechanic) === String(req.user._id);
  if (!isAssigned && req.user.role !== 'admin') {
    throw ApiError.forbidden('Not your assignment');
  }
  if (['completed', 'cancelled'].includes(booking.status)) {
    throw ApiError.badRequest(`Booking is already '${booking.status}'`);
  }

  const record = await ServiceRecord.create({
    booking: booking._id,
    service: booking.service,
    mechanic: booking.mechanic,
    vehicle: booking.vehicle,
    workDone: req.body.workDone,
    partsUsed: req.body.partsUsed || [],
    cost: req.body.cost ?? booking.totalAmount,
    completedAt: new Date(),
  });

  booking.status = 'completed';
  await booking.save();

  sendServiceCompleteEmail({ ...record.toObject(), booking }).catch(() => {});
  notifyBookingStatus(booking, 'completed').catch(() => {});

  return ApiResponse.created(res, { record, booking }, 'Service completed');
});

/** GET /api/mechanics/records/mine — customer: my completed service history. */
export const getMyServiceRecords = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id }).select('_id');
  const records = await ServiceRecord.find({ booking: { $in: bookings.map((b) => b._id) } })
    .populate('service', 'name')
    .populate('mechanic', 'name')
    .sort('-completedAt');
  return ApiResponse.ok(res, { records }, 'Service history fetched');
});

/** GET /api/mechanics/records — admin: all service records. */
export const getServiceRecords = asyncHandler(async (req, res) => {
  const records = await ServiceRecord.find()
    .populate('mechanic', 'name')
    .populate('service', 'name')
    .sort('-completedAt');
  return ApiResponse.ok(res, { records }, 'Service records fetched');
});
