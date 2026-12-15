import crypto from 'crypto';
import QRCode from 'qrcode';
import env from '../config/env.js';
import Payment from '../models/Payment.js';
import Booking from '../models/Booking.js';
import Service from '../models/Service.js';
import ApiError from '../utils/ApiError.js';

/**
 * Payment orchestration — UPI QR payments for garage services.
 */

/** Build a standard NPCI UPI payment URI for QR code generation. */
export const buildUpiPaymentUri = ({ amount, txnRef, note }) => {
  const params = new URLSearchParams({
    pa: env.UPI_ID,
    pn: env.UPI_MERCHANT_NAME,
    tr: txnRef,
    tn: (note || `Garage Service ${txnRef}`).slice(0, 80),
    am: Number(amount).toFixed(2),
    cu: 'INR',
  });
  return `upi://pay?${params.toString()}`;
};

export const generateQrDataUrl = (payload) =>
  QRCode.toDataURL(payload, {
    width: 320,
    margin: 2,
    errorCorrectionLevel: 'M',
  });

const qrPayloadResponse = async ({ payment, booking = null, service = null }) => ({
  payment,
  booking,
  service,
  qrCodeDataUrl: await generateQrDataUrl(payment.qrUri),
  qrUri: payment.qrUri,
  upiId: env.UPI_ID,
  merchantName: env.UPI_MERCHANT_NAME,
  expiresAt: payment.expiresAt,
});

/**
 * Generate (or reuse unexpired) UPI QR code payment for an existing garage service booking.
 */
export const createQrPaymentForBooking = async ({ booking, userId }) => {
  if (booking.paymentStatus === 'paid') {
    throw ApiError.badRequest('Booking is already paid');
  }
  if (['cancelled', 'no_show'].includes(booking.status)) {
    throw ApiError.badRequest(`Booking is '${booking.status}', not payable`);
  }

  const service = await Service.findById(booking.service);
  if (!service) throw ApiError.notFound('Garage service not found');

  const amount = booking.totalAmount > 0 ? booking.totalAmount : service.priceEstimate;
  const now = new Date();

  const existing = await Payment.findOne({
    booking: booking._id,
    provider: 'upi_qr',
    status: 'pending',
    amount,
    expiresAt: { $gt: now },
  }).sort('-createdAt');

  if (existing) {
    return qrPayloadResponse({ payment: existing, booking, service });
  }

  const txnRef = `SRV-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
  const expiresAt = new Date(Date.now() + env.QR_PAYMENT_TTL_MINS * 60 * 1000);
  const note = `Garage: ${service.name} (${String(booking._id).slice(-6)})`;

  const qrUri = buildUpiPaymentUri({ amount, txnRef, note });

  const payment = await Payment.create({
    booking: booking._id,
    service: service._id,
    user: userId,
    amount,
    currency: 'inr',
    provider: 'upi_qr',
    providerSessionId: txnRef,
    qrReference: txnRef,
    qrUri,
    expiresAt,
    status: 'pending',
  });

  booking.payment = payment._id;
  await booking.save();

  return qrPayloadResponse({ payment, booking, service });
};

/**
 * Generate a UPI QR code payment directly from a garage service ID.
 */
export const createQrPaymentByServiceId = async ({ userId, serviceId }) => {
  const service = await Service.findById(serviceId);
  if (!service || !service.isActive) {
    throw ApiError.notFound('Garage service not found');
  }

  const now = new Date();
  const existing = await Payment.findOne({
    user: userId,
    service: service._id,
    booking: null,
    provider: 'upi_qr',
    status: 'pending',
    amount: service.priceEstimate,
    expiresAt: { $gt: now },
  }).sort('-createdAt');

  if (existing) {
    return qrPayloadResponse({ payment: existing, service });
  }

  const txnRef = `SRV-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
  const expiresAt = new Date(Date.now() + env.QR_PAYMENT_TTL_MINS * 60 * 1000);
  const note = `Service ${String(service._id).slice(-6)}: ${service.name}`;

  const qrUri = buildUpiPaymentUri({
    amount: service.priceEstimate,
    txnRef,
    note,
  });

  const payment = await Payment.create({
    service: service._id,
    user: userId,
    amount: service.priceEstimate,
    currency: 'inr',
    provider: 'upi_qr',
    providerSessionId: txnRef,
    qrReference: txnRef,
    qrUri,
    expiresAt,
    status: 'pending',
  });

  return qrPayloadResponse({ payment, service });
};

/**
 * Confirm a garage service UPI QR payment (with optional UTR in non-production, required UTR in production).
 */
export const confirmServiceQrPayment = async ({ paymentId, userId, isAdmin = false, utr }) => {
  const payment = await Payment.findById(paymentId);
  if (!payment) throw ApiError.notFound('Payment not found');

  if (!isAdmin && String(payment.user) !== String(userId)) {
    throw ApiError.forbidden('Not your payment');
  }
  if (payment.provider !== 'upi_qr' || !payment.service) {
    throw ApiError.badRequest('Payment is not a garage service QR payment');
  }

  let booking = null;
  if (payment.booking) {
    booking = await Booking.findById(payment.booking);
    if (!booking) throw ApiError.notFound('Booking not found');
    if (['cancelled', 'no_show'].includes(booking.status)) {
      throw ApiError.badRequest(`Cannot pay for a '${booking.status}' booking`);
    }
  }

  const service = await Service.findById(payment.service);

  if (payment.status === 'succeeded') {
    return { payment, booking, service };
  }
  if (payment.status === 'failed') {
    throw ApiError.badRequest('Payment has failed or expired. Please generate a new QR code.');
  }
  if (payment.expiresAt && payment.expiresAt < new Date()) {
    payment.status = 'failed';
    await payment.save();
    throw ApiError.badRequest('QR code has expired. Please generate a new QR code.');
  }

  const trimmedUtr = typeof utr === 'string' ? utr.trim() : '';
  if (!trimmedUtr && env.NODE_ENV === 'production') {
    throw ApiError.badRequest('UPI transaction reference (UTR) is required');
  }
  const resolvedUtr = trimmedUtr || `SIM-${payment.qrReference}`;

  payment.status = 'succeeded';
  payment.utr = resolvedUtr;
  payment.paymentIntentId = resolvedUtr;
  payment.paidAt = new Date();
  await payment.save();

  if (booking) {
    booking.payment = payment._id;
    booking.paymentStatus = 'paid';
    if (booking.status === 'pending') {
      booking.status = 'confirmed';
    }
    await booking.save();
  }

  return { payment, booking, service };
};
