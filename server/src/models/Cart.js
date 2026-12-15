import mongoose from 'mongoose';

/** Customer cart — one per user. */
const cartItemSchema = new mongoose.Schema(
  {
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    qty: { type: Number, default: 1, min: [1, 'Quantity must be at least 1'] },
    price: { type: Number, required: true, min: 0 }, // snapshot at add-to-cart time
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [cartItemSchema],
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

cartSchema.virtual('totalAmount').get(function totalAmount() {
  return this.items.reduce((sum, item) => sum + item.price * item.qty, 0);
});

export default mongoose.model('Cart', cartSchema);
