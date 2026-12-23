import mongoose from 'mongoose'

const maintenanceRecordSchema = new mongoose.Schema({
  motorId: { type: String, required: true, trim: true, maxlength: 80 },
  motorName: { type: String, trim: true, maxlength: 120 },
  type: { type: String, enum: ['Emergency', 'Predictive', 'Inspection', 'Preventive'], required: true },
  priority: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], required: true },
  scheduledDate: { type: Date, required: true },
  technician: { type: String, trim: true, maxlength: 120 },
  status: { type: String, enum: ['Overdue', 'In Progress', 'Scheduled', 'Completed'], default: 'Scheduled' },
  notes: { type: String, trim: true, maxlength: 2000 }
}, { timestamps: true })

export default mongoose.models.MaintenanceRecord || mongoose.model('MaintenanceRecord', maintenanceRecordSchema)