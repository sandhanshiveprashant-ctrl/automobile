import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import logger from '../utils/logger.js';
import { sendContactInquiryEmail } from '../services/email.service.js';
import { notifyAdmins } from '../services/notification.service.js';

/** POST /api/contact — forward Contact Us inquiry to admin Gmail + in-app notifications. */
export const submitContactMessage = asyncHandler(async (req, res) => {
  const { name, phone, email, topic, message } = req.body;

  sendContactInquiryEmail({ name, phone, email, topic, message }).catch((err) =>
    logger.error('Contact inquiry email failed:', err.message)
  );
  notifyAdmins({
    title: `Contact: ${topic}`,
    message: `${name} (${phone}): ${message.slice(0, 120)}`,
    type: 'info',
    link: '/admin',
  }).catch(() => {});

  return ApiResponse.ok(res, null, 'Message sent! Our team will contact you shortly.');
});

