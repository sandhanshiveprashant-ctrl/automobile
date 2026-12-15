import mongoose from 'mongoose';

/**
 * Service appointment (slot, vehicle, mechanic).
 * The customer's vehicle is captured as info (they may not own a store Vehicle).
 */
const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    vehicle: {
      plateNumber: { type: String, required: true, uppercase: true, trim: true },
      make: { type: String, trim: true },
      model: { type: String, trim: true },
    },
    mechanic: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    date: { type: Date, required: true }, // the service day (00:00 local)
    startTime: { type: String, required: true }, // "09:00"
    endTime: { type: String, required: true }, // "11:00"
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'],
      default: 'pending',
    },
    totalAmount: { type: Number, default: 0, min: 0 },
    payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid'],
      default: 'unpaid',
    },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

// one booking per mechanic per start slot
bookingSchema.index({ mechanic: 1, date: 1, startTime: 1 }, { unique: true, sparse: true });

export default mongoose.model('Booking', bookingSchema);
