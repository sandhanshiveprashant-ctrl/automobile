import Booking from '../models/Booking.js';
import Service from '../models/Service.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';

/** Slot grid config — garage hours 09:00–18:00, 60-minute slots. */
export const SLOT_MINUTES = 60;
export const OPEN_HOUR = 9;
export const CLOSE_HOUR = 18;

const pad = (n) => String(n).padStart(2, '0');

/** All theoretical start times, e.g. ["09:00", …, "17:00"]. */
export const getAllSlots = () => {
  const slots = [];
  for (let h = OPEN_HOUR; h + SLOT_MINUTES / 60 <= CLOSE_HOUR; h += SLOT_MINUTES / 60) {
    slots.push(`${pad(h)}:00`);
  }
  return slots;
};

/** "09:00" → 0 (slot index from opening). */
const slotIndex = (slot) => {
  const [h, m] = slot.split(':').map(Number);
  return (h * 60 + m - OPEN_HOUR * 60) / SLOT_MINUTES;
};

/** 2 → "11:00"  (absolute minutes from midnight → "HH:mm"). */
const hhmm = (minutes) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

/** Booking occupying `slot` for `span` slots ends at slot start + span * SLOT_MINUTES. */
const endTimeFrom = (slot, span) =>
  hhmm(OPEN_HOUR * 60 + slotIndex(slot) * SLOT_MINUTES + span * SLOT_MINUTES);

/** Service duration → how many 60-min slots it blocks. */
const spanOf = (service) => Math.max(1, Math.ceil((service.durationMins || 60) / SLOT_MINUTES));

/** Normalize either a Date (from Joi.date()) or 'YYYY-MM-DD' string to 'YYYY-MM-DD'. */
export const toIsoDate = (dateInput) =>
  typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)
    ? dateInput
    : new Date(dateInput).toISOString().slice(0, 10);

export const dayRange = (dateInput) => {
  const isoDate = toIsoDate(dateInput);
  const start = new Date(`${isoDate}T00:00:00`);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
};

/**
 * Build per-mechanic busy sets for a day.
 * Convention: a booking [startTime, endTime) blocks every slot index in that range.
 */
const computeBusy = async (dateStr) => {
  const mechanics = await User.find({ role: 'mechanic', isActive: true }).select('_id');
  const busy = new Map(mechanics.map((m) => [String(m._id), new Set()]));

  const { start, end } = dayRange(dateStr);
  const bookings = await Booking.find({
    date: { $gte: start, $lt: end },
    status: { $nin: ['cancelled', 'no_show'] },
    mechanic: { $ne: null },
  }).select('mechanic startTime endTime');

  for (const b of bookings) {
    const set = busy.get(String(b.mechanic));
    if (!set) continue;
    const from = slotIndex(b.startTime);
    const to = b.endTime ? slotIndex(b.endTime) : from + 1;
    for (let i = from; i < to; i += 1) set.add(i);
  }

  return { mechanics, busy };
};

const isFree = (busySet, from, span) => {
  for (let i = from; i < from + span; i += 1) {
    if (busySet.has(i)) return false;
  }
  return true;
};

/**
 * Slot-availability logic (shared by GET /bookings/slots and booking creation).
 * A slot is available when ANY active mechanic is free across the full span.
 */
export const getAvailableSlots = async (dateStr, serviceId) => {
  const service = await Service.findById(serviceId);
  if (!service || !service.isActive) throw ApiError.notFound('Service not found');

  const span = spanOf(service);
  const { mechanics, busy } = await computeBusy(dateStr);

  const slots = getAllSlots().map((slot) => ({
    slot,
    available:
      mechanics.length > 0 && mechanics.some((m) => isFree(busy.get(String(m._id)), slotIndex(slot), span)),
  }));

  return { service, slots, span };
};

/**
 * Create a booking on a slot after re-checking availability
 * (guards against two clients racing for the same slot).
 */
export const createBookingWithSlot = async ({ user, serviceId, vehicle, date, slot, notes }) => {
  const isoDate = toIsoDate(date);
  const { service, slots, span } = await getAvailableSlots(isoDate, serviceId);

  const target = slots.find((s) => s.slot === slot);
  if (!target) throw ApiError.badRequest(`Invalid slot '${slot}'`);
  if (!target.available) throw ApiError.conflict('Slot no longer available');

  const { mechanics, busy } = await computeBusy(date);
  const from = slotIndex(slot);
  const mechanic = mechanics.find((m) => isFree(busy.get(String(m._id)), from, span));
  if (!mechanic) throw ApiError.conflict('Slot no longer available');

  const booking = await Booking.create({
    user: user._id,
    service: service._id,
    vehicle,
    date: new Date(`${isoDate}T00:00:00`),
    startTime: slot,
    endTime: endTimeFrom(slot, span),
    mechanic: mechanic._id,
    totalAmount: service.priceEstimate,
    notes,
    status: 'pending',
  });

  return booking.populate([
    { path: 'service', select: 'name priceEstimate durationMins' },
    { path: 'mechanic', select: 'name email' },
    { path: 'user', select: 'name email phone' },
  ]);
};
