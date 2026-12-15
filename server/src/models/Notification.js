import mongoose from 'mongoose';

/** In-app notifications. */
const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['info', 'booking', 'order', 'payment', 'system'],
      default: 'info',
    },
    isRead: { type: Boolean, default: false },
    link: { type: String }, // deep link in the SPA, e.g. /my-bookings
  },
  { timestamps: true }
);

export default mongoose.model('Notification', notificationSchema);
