import mongoose from 'mongoose';

/** Ratings for vehicles & services. */
const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: { type: String, enum: ['vehicle', 'service'], required: true },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
    rating: {
      type: Number,
      required: true,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    comment: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

// one review per user per target (partial indexes keep the two targets apart)
reviewSchema.index(
  { user: 1, vehicle: 1 },
  { unique: true, partialFilterExpression: { vehicle: { $type: 'objectId' } } }
);
reviewSchema.index(
  { user: 1, service: 1 },
  { unique: true, partialFilterExpression: { service: { $type: 'objectId' } } }
);

// a review must point at the target it claims
reviewSchema.pre('validate', function checkTarget(next) {
  if (this.targetType === 'vehicle' && !this.vehicle) {
    return next(new Error('vehicle id is required for a vehicle review'));
  }
  if (this.targetType === 'service' && !this.service) {
    return next(new Error('service id is required for a service review'));
  }
  next();
});

export default mongoose.model('Review', reviewSchema);
