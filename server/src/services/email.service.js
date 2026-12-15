import { sendMail } from '../config/mailer.js';
import env from '../config/env.js';
import User from '../models/User.js';

const PLACEHOLDER_EMAILS = new Set([
  'you@example.com',
  'admin@example.com',
  'your-gmail@gmail.com',
  'admin-gmail@gmail.com',
]);

const isDeliverable = (email) =>
  Boolean(email && !PLACEHOLDER_EMAILS.has(email.trim().toLowerCase()) && !email.endsWith('.local'));

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Resolve real admin Gmail/email recipients (ADMIN_EMAIL + active admin users, falling back to SMTP_USER). */
export const getAdminEmails = async () => {
  const recipients = new Set();
  if (isDeliverable(env.ADMIN_EMAIL)) recipients.add(env.ADMIN_EMAIL.trim());

  const admins = await User.find({ role: 'admin', isActive: true }).select('email').lean();
  for (const admin of admins) {
    if (isDeliverable(admin.email)) recipients.add(admin.email.trim());
  }

  if (!recipients.size && isDeliverable(env.SMTP_USER)) {
    recipients.add(env.SMTP_USER.trim());
  }
  return [...recipients];
};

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
    html: shell('Welcome 👋', `<p>Hi ${escapeHtml(user.name)},</p><p>Your account is ready. Browse vehicles or book a service any time at <a href="${env.CLIENT_URL}">${env.CLIENT_URL}</a>.</p>`),
  });

export const sendBookingConfirmation = (booking) =>
  sendMail({
    to: booking.user?.email,
    subject: `Service Booking Confirmed — ${booking.service?.name || 'Garage Service'}`,
    html: shell('Booking confirmed 🔧', `
      <p>Hi ${escapeHtml(booking.user?.name || 'Customer')}, your service appointment is booked.</p>
      <ul>
        <li>Service: <strong>${escapeHtml(booking.service?.name)}</strong></li>
        <li>Date: <strong>${new Date(booking.date).toDateString()}</strong></li>
        <li>Slot: <strong>${escapeHtml(booking.startTime)} – ${escapeHtml(booking.endTime)}</strong></li>
        <li>Vehicle: <strong>${escapeHtml(booking.vehicle?.make)} ${escapeHtml(booking.vehicle?.model)} (${escapeHtml(booking.vehicle?.plateNumber)})</strong></li>
        <li>Estimated Price: <strong>₹${booking.totalAmount ?? booking.service?.priceEstimate ?? 0}</strong></li>
      </ul>
      <p><a href="${env.CLIENT_URL}/my-bookings">View my bookings</a></p>`),
  });

export const sendAdminNewBookingEmail = async (booking) => {
  const admins = await getAdminEmails();
  if (!admins.length) return null;

  return sendMail({
    to: admins,
    subject: `[RonakAutoMobile] New Service Booking — ${booking.service?.name || 'Service'}`,
    html: shell('New Service Booking 🔧', `
      <p>A customer has booked a new garage service appointment.</p>
      <ul>
        <li>Customer: <strong>${escapeHtml(booking.user?.name)}</strong> (${escapeHtml(booking.user?.email)}${booking.user?.phone ? `, ${escapeHtml(booking.user.phone)}` : ''})</li>
        <li>Service: <strong>${escapeHtml(booking.service?.name)}</strong></li>
        <li>Date & Slot: <strong>${new Date(booking.date).toDateString()} · ${escapeHtml(booking.startTime)} – ${escapeHtml(booking.endTime)}</strong></li>
        <li>Vehicle: <strong>${escapeHtml(booking.vehicle?.make)} ${escapeHtml(booking.vehicle?.model)} (${escapeHtml(booking.vehicle?.plateNumber)})</strong></li>
        <li>Mechanic: <strong>${escapeHtml(booking.mechanic?.name || 'Unassigned')}</strong></li>
        <li>Estimated Amount: <strong>₹${booking.totalAmount ?? booking.service?.priceEstimate ?? 0}</strong></li>
        ${booking.notes ? `<li>Notes: ${escapeHtml(booking.notes)}</li>` : ''}
      </ul>
      <p><a href="${env.CLIENT_URL}/admin/bookings">Manage bookings in Admin</a></p>`),
  });
};

export const sendOrderConfirmation = (order, customer) => {
  const recipient = customer?.email || order.user?.email;
  const name = customer?.name || order.user?.name || 'Customer';
  if (!recipient) return Promise.resolve(null);

  return sendMail({
    to: recipient,
    subject: `Vehicle Booking Confirmed — Order #${String(order._id).slice(-8)}`,
    html: shell('Vehicle order received 🚗', `
      <p>Hi ${escapeHtml(name)}, thanks for booking with RonakAutoMobile.</p>
      <ul>${order.items.map((i) => `<li>${escapeHtml(i.title)} × ${i.qty} — ₹${i.price}</li>`).join('')}</ul>
      <p>Total: <strong>₹${order.totalAmount}</strong></p>
      <p><a href="${env.CLIENT_URL}/account/orders">View my orders</a></p>`),
  });
};

export const sendAdminNewOrderEmail = async (order, customer) => {
  const admins = await getAdminEmails();
  if (!admins.length) return null;

  const addr = order.shippingAddress || {};
  const addressLine = [addr.line1, addr.city, addr.state, addr.postalCode].filter(Boolean).join(', ');

  return sendMail({
    to: admins,
    subject: `[RonakAutoMobile] New Vehicle Order #${String(order._id).slice(-8)}`,
    html: shell('New Vehicle Order 🚗', `
      <p>A customer has placed a new vehicle booking/order.</p>
      <ul>
        <li>Order ID: <strong>#${String(order._id).slice(-8)}</strong></li>
        <li>Customer: <strong>${escapeHtml(customer?.name || order.user?.name)}</strong> (${escapeHtml(customer?.email || order.user?.email)})</li>
        ${addr.phone || customer?.phone ? `<li>Phone: <strong>${escapeHtml(addr.phone || customer?.phone)}</strong></li>` : ''}
        ${addressLine ? `<li>Address: ${escapeHtml(addressLine)}</li>` : ''}
        <li>Total: <strong>₹${order.totalAmount}</strong></li>
        ${order.notes ? `<li>Notes: ${escapeHtml(order.notes)}</li>` : ''}
      </ul>
      <p><strong>Vehicles:</strong></p>
      <ul>${order.items.map((i) => `<li>${escapeHtml(i.title)} × ${i.qty} — ₹${i.price}</li>`).join('')}</ul>
      <p><a href="${env.CLIENT_URL}/admin/orders">View orders in Admin</a></p>`),
  });
};

export const sendServiceCompleteEmail = (record) =>
  sendMail({
    to: record.booking?.user?.email,
    subject: `Service completed — ${record.invoiceNumber}`,
    html: shell('Service complete ✅', `
      <p>Work on <strong>${escapeHtml(record.vehicle?.plateNumber)}</strong> is done.</p>
      <p>${escapeHtml(record.workDone)}</p>
      <p>Invoice: <strong>${escapeHtml(record.invoiceNumber)}</strong> — ₹${record.cost}</p>`),
  });

export const sendContactInquiryEmail = async ({ name, phone, email, topic, message }) => {
  const admins = await getAdminEmails();
  const recipients = admins.length ? admins : ['paridasagar412@gmail.com'];

  return sendMail({
    to: recipients,
    subject: `[RonakAutoMobile] Contact Inquiry — ${topic}`,
    html: shell('New Contact Message 📩', `
      <p>You received a new inquiry from the Contact Us page.</p>
      <ul>
        <li>Name: <strong>${escapeHtml(name)}</strong></li>
        <li>Mobile: <strong>${escapeHtml(phone)}</strong></li>
        ${email ? `<li>Email: <strong>${escapeHtml(email)}</strong></li>` : ''}
        <li>Topic: <strong>${escapeHtml(topic)}</strong></li>
      </ul>
      <p><strong>Message:</strong></p>
      <p style="white-space:pre-line;background:#f9fafb;padding:12px;border-radius:6px;border:1px solid #e5e7eb">${escapeHtml(message)}</p>`),
  });
};
