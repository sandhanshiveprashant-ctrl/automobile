import mongoose from 'mongoose';

/** Completed service history / invoice. */
const serviceRecordSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
    mechanic: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    vehicle: {
      plateNumber: { type: String, required: true, uppercase: true, trim: true },
      make: { type: String, trim: true },
      model: { type: String, trim: true },
    },
    workDone: { type: String, required: [true, 'Describe the work done'], trim: true },
    partsUsed: [{ type: String, trim: true }],
    cost: { type: Number, default: 0, min: 0 },
    completedAt: { type: Date, default: Date.now },
    invoiceNumber: { type: String, unique: true, sparse: true },
  },
  { timestamps: true }
);

// auto invoice number: SRV-<timestamp base36>
serviceRecordSchema.pre('validate', function makeInvoice(next) {
  if (!this.invoiceNumber) {
    this.invoiceNumber = `SRV-${Date.now().toString(36).toUpperCase()}`;
  }
  next();
});

export default mongoose.model('ServiceRecord', serviceRecordSchema);
