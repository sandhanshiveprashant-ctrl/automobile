/** Shared constants for the SPA. */

export const ROLES = {
  CUSTOMER: 'customer',
  MECHANIC: 'mechanic',
  ADMIN: 'admin',
};

export const ORDER_STATUSES = [
  'pending',
  'paid',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

export const BOOKING_STATUSES = [
  'pending',
  'confirmed',
  'in_progress',
  'completed',
  'cancelled',
  'no_show',
];

export const FUEL_TYPES = ['petrol', 'diesel', 'electric', 'hybrid', 'cng'];

export const TRANSMISSIONS = ['manual', 'automatic'];

/** Garage slot grid (mirrors server/src/services/booking.service.js). */
export const SLOT_MINUTES = 60;
export const OPEN_HOUR = 9;
export const CLOSE_HOUR = 18;

export const STATUS_TONE = {
  pending: 'badge badge-warn',
  paid: 'badge badge-ok',
  confirmed: 'badge badge-ok',
  in_progress: 'badge badge-info',
  completed: 'badge badge-ok',
  processing: 'badge badge-info',
  shipped: 'badge badge-info',
  delivered: 'badge badge-ok',
  cancelled: 'badge badge-muted',
  no_show: 'badge badge-danger',
};
