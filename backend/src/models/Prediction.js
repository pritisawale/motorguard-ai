import mongoose from 'mongoose'

const findingSchema = new mongoose.Schema({
  metric: { type: String, enum: ['Temperature', 'Vibration', 'Health'], required: true },
  observedValue: { type: Number, required: true },
  thresholdValue: { type: Number, required: true },
  severity: { type: String, enum: ['Medium', 'High', 'Critical'], required: true },
  message: { type: String, required: true, maxlength: 240 }
}, { _id: false })

const ai4iReadingsSchema = new mongoose.Schema({
  type: { type: String, enum: ['L', 'M', 'H'], required: true },
  airTemperatureK: { type: Number, required: true, min: 0 },
  processTemperatureK: { type: Number, required: true, min: 0 },
  rotationalSpeedRpm: { type: Number, required: true, min: 0 },
  torqueNm: { type: Number, required: true, min: 0 },
  toolWearMin: { type: Number, required: true, min: 0 }
}, { _id: false })

const motorTelemetrySchema = new mongoose.Schema({
  Temperature: { type: Number, required: true },
  Vibration: { type: Number, required: true },
  RPM: { type: Number, required: true },
  Voltage: { type: Number, required: true },
  Current: { type: Number, required: true },
  Health: { type: Number, required: true }
}, { _id: false })

const predictionSchema = new mongoose.Schema({
  motorId: { type: String, required: true, trim: true, index: true },
  motorName: { type: String, trim: true, maxlength: 120 },
  location: { type: String, trim: true, maxlength: 160 },
  plant: { type: String, trim: true, maxlength: 160 },
  source: { type: String, enum: ['rule-based-demo', 'uci-ai4i-2020-rf'], required: true },
  riskLevel: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], required: true },
  failureProbability: { type: Number, min: 0, max: 1 },
  decisionThreshold: { type: Number, min: 0, max: 1 },
  predictedStatus: { type: String, enum: ['Failure', 'No Failure'] },
  modelVersion: { type: String, maxlength: 80 },
  inputReadings: { type: ai4iReadingsSchema },
  motorTelemetry: { type: motorTelemetrySchema },
  inputWarnings: { type: [String], default: [] },
  findings: { type: [findingSchema], default: [] },
  recommendation: { type: String, required: true, maxlength: 500 },
  evaluatedAt: { type: Date, required: true }
}, { timestamps: true })

export default mongoose.models.Prediction || mongoose.model('Prediction', predictionSchema)