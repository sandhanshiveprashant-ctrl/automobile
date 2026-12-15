import mongoose from 'mongoose';

/** Vehicle purchase orders. */
const orderItemSchema = new mongoose.Schema(
  {
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    title: { type: String, required: true }, // snapshot
    price: { type: Number, required: true, min: 0 },
    qty: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: {
      type: [orderItemSchema],
      validate: [(v) => v.length > 0, 'Order needs at least one item'],
    },
    totalAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    shippingAddress: {
      line1: String,
      city: String,
      state: String,
      postalCode: String,
      country: { type: String, default: 'IN' },
      phone: String,
    },
    payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
