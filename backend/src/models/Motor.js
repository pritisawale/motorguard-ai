import mongoose from 'mongoose'

const motorSchema = new mongoose.Schema({
  Motor_ID: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  location: { type: String, trim: true, maxlength: 160 },
  plant: { type: String, trim: true, maxlength: 160 },
  Temperature: { type: Number, required: true, min: 0 },
  Vibration: { type: Number, required: true, min: 0 },
  RPM: { type: Number, required: true, min: 0 },
  Voltage: { type: Number, required: true, min: 0 },
  Current: { type: Number, required: true, min: 0 },
  Health: { type: Number, required: true, min: 0, max: 100 },
  status: { type: String, enum: ['Healthy', 'Warning', 'Critical'] }
}, { timestamps: true })

export default mongoose.models.Motor || mongoose.model('Motor', motorSchema)