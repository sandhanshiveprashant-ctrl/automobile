import mongoose from 'mongoose';

/**
 * Vehicle brands / manufacturers.
 */
const brandSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Brand name is required'], unique: true, trim: true },
    slug: { type: String, unique: true, lowercase: true },
    logo: { type: String },
  },
  { timestamps: true }
);

brandSchema.pre('validate', function makeSlug(next) {
  if (this.name && !this.slug) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  next();
});

export default mongoose.model('Brand', brandSchema);
