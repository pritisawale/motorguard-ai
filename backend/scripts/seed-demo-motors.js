import mongoose from 'mongoose'
import Motor from '../src/models/Motor.js'
import { connectDB } from '../src/config/db.js'

const demoMotors = [
  {
    Motor_ID: 'M101',
    name: 'North Line Intake Fan',
    location: 'Intake Line A',
    plant: 'Plant North',
    Temperature: 58.4,
    Vibration: 1.6,
    RPM: 1780,
    Voltage: 415,
    Current: 18.7,
    Health: 96,
    status: 'Healthy',
  },
  {
    Motor_ID: 'M102',
    name: 'Hydraulic Press Drive',
    location: 'Press Bay 2',
    plant: 'Plant North',
    Temperature: 72.1,
    Vibration: 3.4,
    RPM: 1460,
    Voltage: 412,
    Current: 27.3,
    Health: 82,
    status: 'Warning',
  },
  {
    Motor_ID: 'M103',
    name: 'Packaging Conveyor Motor',
    location: 'Packaging Line 1',
    plant: 'Plant West',
    Temperature: 63.7,
    Vibration: 2.2,
    RPM: 1765,
    Voltage: 416,
    Current: 21.1,
    Health: 91,
    status: 'Healthy',
  },
  {
    Motor_ID: 'M104',
    name: 'Cooling Tower Pump',
    location: 'Utilities Room',
    plant: 'Plant West',
    Temperature: 86.3,
    Vibration: 5.2,
    RPM: 1485,
    Voltage: 405,
    Current: 34.6,
    Health: 56,
    status: 'Critical',
  },
  {
    Motor_ID: 'M105',
    name: 'Air Compressor Main Drive',
    location: 'Compressor Hall',
    plant: 'Plant Central',
    Temperature: 77.5,
    Vibration: 4.1,
    RPM: 2960,
    Voltage: 408,
    Current: 31.8,
    Health: 74,
    status: 'Warning',
  },
  {
    Motor_ID: 'M106',
    name: 'Exhaust Ventilation Motor',
    location: 'Finishing Area',
    plant: 'Plant Central',
    Temperature: 54.8,
    Vibration: 1.3,
    RPM: 1180,
    Voltage: 418,
    Current: 14.2,
    Health: 98,
    status: 'Healthy',
  },
]

const sanitizeError = (error) => {
  let message = String(error?.message || 'Unexpected failure')
  const uri = process.env.MONGODB_URI
  if (uri) message = message.replaceAll(uri, '[redacted MongoDB URI]')
  return message
    .replace(/mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi, '[redacted MongoDB URI]')
    .replace(/\b(password|passwd|pwd|username|user)\s*[:=]\s*[^,\s;]+/gi, '$1=[redacted]')
}

const seed = async () => {
  const connected = await connectDB()
  if (!connected) throw new Error('MongoDB connection unavailable')

  for (const motor of demoMotors) {
    await new Motor(motor).validate()
  }

  const result = await Motor.bulkWrite(demoMotors.map((motor) => ({
    updateOne: {
      filter: { Motor_ID: motor.Motor_ID },
      update: { $setOnInsert: motor },
      upsert: true,
    },
  })))

  const seededIds = demoMotors.map(({ Motor_ID }) => Motor_ID)
  const records = await Motor.find(
    { Motor_ID: { $in: seededIds } },
    { Motor_ID: 1, name: 1, Health: 1, _id: 0 },
  ).sort({ Motor_ID: 1 }).lean()

  if (records.length !== demoMotors.length) {
    throw new Error(`Verification found ${records.length} of ${demoMotors.length} demo motors`)
  }

  console.log(`Demo motor seed verified: ${records.length} records found; ${result.upsertedCount} inserted, existing records preserved.`)
  for (const { Motor_ID, name, Health } of records) {
    console.log(`${Motor_ID} | ${name} | Health: ${Health}`)
  }
}

try {
  await seed()
} catch (error) {
  console.error(`Demo motor seed failed: ${error.name || 'Error'}: ${sanitizeError(error)}`)
  process.exitCode = 1
} finally {
  await mongoose.disconnect().catch(() => {})
}