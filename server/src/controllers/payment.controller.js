import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  confirmServiceQrPayment as confirmServiceQrPaymentService,
  createQrPaymentByServiceId,
  createQrPaymentForBooking,
  generateQrDataUrl,
} from '../services/payment.service.js';

/**
 * POST /api/payments/qr/service/generate — { serviceId } or { bookingId }.
 * Generates a UPI QR payment strictly for garage services / bookings (not showroom vehicles).
 */
export const generateServiceQrPayment = asyncHandler(async (req, res) => {
  const { serviceId, bookingId } = req.body;

  if (serviceId) {
    const result = await createQrPaymentByServiceId({
      userId: req.user._id,
      serviceId,
    });
    return ApiResponse.created(res, result, 'QR payment generated for garage service');
  }

  const booking = await Booking.findById(bookingId);
  if (!booking) throw ApiError.notFound('Booking not found');
  if (String(booking.user) !== String(req.user._id)) throw ApiError.forbidden('Not your booking');

  const result = await createQrPaymentForBooking({
    booking,
    userId: req.user._id,
  });
  return ApiResponse.created(res, result, 'QR payment generated for service booking');
});

/**
 * POST /api/payments/qr/service/:paymentId/confirm — confirm a garage service QR payment.
 */
export const confirmServiceQrPayment = asyncHandler(async (req, res) => {
  const result = await confirmServiceQrPaymentService({
    paymentId: req.params.paymentId,
    userId: req.user._id,
    isAdmin: req.user.role === 'admin',
    utr: req.body.utr,
  });
  return ApiResponse.ok(res, result, 'Garage service payment confirmed');
});

/**
 * GET /api/payments/qr/service/:paymentId — fetch garage service QR payment + refreshed QR image.
 */
export const getServiceQrPayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.paymentId).populate(
    'service',
    'name priceEstimate durationMins'
  );
  if (!payment || !payment.service) throw ApiError.notFound('Service payment not found');

  const isOwner = String(payment.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') throw ApiError.forbidden('Not your payment');

  const booking = payment.booking ? await Booking.findById(payment.booking) : null;
  const qrCodeDataUrl = payment.qrUri ? await generateQrDataUrl(payment.qrUri) : null;

  return ApiResponse.ok(
    res,
    {
      payment,
      booking,
      service: payment.service,
      qrCodeDataUrl,
      qrUri: payment.qrUri,
      upiId: env.UPI_ID,
      merchantName: env.UPI_MERCHANT_NAME,
      expiresAt: payment.expiresAt,
    },
    'Service QR payment fetched'
  );
});

/** GET /api/payments/booking/:bookingId — payment status for a garage booking (owner/admin). */
export const getPaymentForBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.bookingId);
  if (!booking) throw ApiError.notFound('Booking not found');

  const isOwner = String(booking.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') throw ApiError.forbidden('Not your booking');

  const payment = await Payment.findOne({ booking: booking._id }).sort('-createdAt');
  return ApiResponse.ok(res, { payment: payment || null }, 'Payment fetched');
});
