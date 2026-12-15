import mongoose from 'mongoose';

/** Garage service catalog — repair, oil change, detailing… */
const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Service name is required'], trim: true },
    slug: { type: String, unique: true, lowercase: true },
    description: { type: String, trim: true },
    priceEstimate: { type: Number, required: true, min: [0, 'Price cannot be negative'] },
    durationMins: { type: Number, default: 60, min: 15 }, // drives slot sizing
    image: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

serviceSchema.pre('validate', function makeSlug(next) {
  if (this.name && !this.slug) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  next();
});

export default mongoose.model('Service', serviceSchema);
