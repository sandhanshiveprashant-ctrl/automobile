import Notification from '../models/Notification.js';
import User from '../models/User.js';

/** In-app notification helpers. */

export const notifyUser = (userId, { title, message, type = 'info', link }) =>
  Notification.create({ user: userId, title, message, type, link });

export const notifyAdmins = async ({ title, message, type = 'system', link }) => {
  const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
  if (!admins.length) return [];
  return Notification.insertMany(
    admins.map((a) => ({ user: a._id, title, message, type, link }))
  );
};

export const notifyNewBooking = async (booking) => {
  const title = 'New booking';
  const message = `Booking for "${booking.service?.name}" on ${new Date(booking.date).toDateString()} at ${booking.startTime}`;
  await notifyUser(booking.user, { title, message, type: 'booking', link: '/my-bookings' });
  if (booking.mechanic) {
    await notifyUser(booking.mechanic, {
      title: 'New assignment',
      message: `You have been assigned a ${booking.service?.name} booking at ${booking.startTime}.`,
      type: 'booking',
      link: '/account/profile',
    });
  }
  await notifyAdmins({ title, message, type: 'booking', link: '/admin/bookings' });
};

export const notifyNewOrder = async (order) => {
  const title = 'Order placed';
  const message = `Order ${order._id} — ₹${order.totalAmount}`;
  await notifyUser(order.user, { title, message, type: 'order', link: '/account/orders' });
  await notifyAdmins({ title, message, type: 'order', link: '/admin/orders' });
};

export const notifyBookingStatus = (booking, status) =>
  notifyUser(booking.user, {
    title: `Booking ${status.replace('_', ' ')}`,
    message: `Your booking on ${new Date(booking.date).toDateString()} is now "${status}".`,
    type: 'booking',
    link: '/my-bookings',
  });
