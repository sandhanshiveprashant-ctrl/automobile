import mongoose from 'mongoose';

/** Transaction records (Stripe order checkout & UPI QR garage service payments). */
const paymentSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', index: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', index: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'inr' },
    provider: {
      type: String,
      enum: ['stripe', 'upi_qr'],
      default: 'stripe',
    },
    providerSessionId: { type: String, index: true }, // checkout session id
    paymentIntentId: { type: String },
    qrReference: { type: String, index: true },
    qrUri: { type: String },
    utr: { type: String, trim: true },
    expiresAt: { type: Date },
    paidAt: { type: Date },
    status: {
      type: String,
      enum: ['pending', 'succeeded', 'failed', 'refunded'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Payment', paymentSchema);
