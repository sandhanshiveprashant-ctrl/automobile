import mongoose from 'mongoose';

/**
 * Store listing — a vehicle for sale.
 */
const vehicleSchema = new mongoose.Schema(
  {
    brand: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    title: { type: String, required: [true, 'Title is required'], trim: true },
    description: { type: String, trim: true },
    price: { type: Number, required: true, min: [0, 'Price cannot be negative'] },
    year: { type: Number, min: 1950, max: 2100 },
    mileage: { type: Number, min: 0 },
    fuelType: {
      type: String,
      enum: ['petrol', 'diesel', 'electric', 'hybrid', 'cng'],
      default: 'petrol',
    },
    transmission: { type: String, enum: ['manual', 'automatic'], default: 'manual' },
    images: [{ type: String }],
    stock: { type: Number, default: 1, min: 0 },
    specs: { type: Map, of: String }, // flexible key/value extras (engine, color…)
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// full-text search + common filter indexes
vehicleSchema.index({ title: 'text', description: 'text' });
vehicleSchema.index({ brand: 1, category: 1, price: 1 });

export default mongoose.model('Vehicle', vehicleSchema);
