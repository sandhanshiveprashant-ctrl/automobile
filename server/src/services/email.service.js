import { sendMail } from '../config/mailer.js';
import env from '../config/env.js';

/**
 * Transactional email templates (best-effort — mailer may be unconfigured).
 */
const shell = (title, body) => `
  <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
    <div style="background:#111827;color:#fff;padding:16px 24px"><strong>${title}</strong></div>
    <div style="padding:24px;color:#111827">${body}</div>
    <div style="padding:12px 24px;color:#6b7280;font-size:12px">RonakAutoMobile — Vehicles & Service</div>
  </div>`;

export const sendWelcomeEmail = (user) =>
  sendMail({
    to: user.email,
    subject: 'Welcome to RonakAutoMobile',
    html: shell('Welcome 👋', `<p>Hi ${user.name},</p><p>Your account is ready. Browse vehicles or book a service any time at <a href="${env.CLIENT_URL}">${env.CLIENT_URL}</a>.</p>`),
  });

export const sendBookingConfirmation = (booking) =>
  sendMail({
    to: booking.user?.email,
    subject: 'Booking confirmation',
    html: shell('Booking confirmed 🔧', `
      <p>Your appointment is booked.</p>
      <ul>
        <li>Service: <strong>${booking.service?.name}</strong></li>
        <li>Date: <strong>${new Date(booking.date).toDateString()}</strong></li>
        <li>Slot: <strong>${booking.startTime} – ${booking.endTime}</strong></li>
        <li>Vehicle: <strong>${booking.vehicle?.plateNumber}</strong></li>
      </ul>`),
  });

export const sendOrderConfirmation = (order) =>
  sendMail({
    to: order.user?.email,
    subject: `Order ${order._id} received`,
    html: shell('Order received 🚗', `
      <p>Thanks for your purchase.</p>
      <ul>${order.items.map((i) => `<li>${i.title} × ${i.qty} — ₹${i.price}</li>`).join('')}</ul>
      <p>Total: <strong>₹${order.totalAmount}</strong></p>`),
  });

export const sendServiceCompleteEmail = (record) =>
  sendMail({
    to: record.booking?.user?.email,
    subject: `Service completed — ${record.invoiceNumber}`,
    html: shell('Service complete ✅', `
      <p>Work on <strong>${record.vehicle?.plateNumber}</strong> is done.</p>
      <p>${record.workDone}</p>
      <p>Invoice: <strong>${record.invoiceNumber}</strong> — ₹${record.cost}</p>`),
  });
