import mongoose from 'mongoose'

const alertSchema = new mongoose.Schema({
  sourcePredictionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Prediction' },
  motorId: { type: String, required: true, trim: true, maxlength: 80 },
  motorName: { type: String, trim: true, maxlength: 120 },
  severity: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], required: true },
  type: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  value: { type: Number, min: 0 },
  threshold: { type: Number, min: 0 },
  unit: { type: String, trim: true, maxlength: 32 },
  status: { type: String, enum: ['Active', 'Acknowledged', 'Resolved'], default: 'Active' },
  occurredAt: { type: Date, default: Date.now }
}, { timestamps: true })

alertSchema.index({ sourcePredictionId: 1 }, { unique: true, sparse: true })

export default mongoose.models.Alert || mongoose.model('Alert', alertSchema)