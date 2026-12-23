import express from 'express'
import Motor from '../models/Motor.js'
import Prediction from '../models/Prediction.js'
import createCrudRouter from './crudRouter.js'
import { ApiError, asyncHandler, sendSuccess } from '../utils/api.js'
import { evaluateMotorRules } from '../utils/predictionRules.js'
import { runAi4iPrediction } from '../services/mlPredictionService.js'
import { createPredictionAlert } from '../services/predictionAlertService.js'

const router = express.Router()

const ai4iNumericFields = [
  'airTemperatureK',
  'processTemperatureK',
  'rotationalSpeedRpm',
  'torqueNm',
  'toolWearMin'
]
const ai4iFields = new Set(['type', ...ai4iNumericFields])

const validateAi4iReadings = (value) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new ApiError(400, 'INVALID_PREDICTION_INPUT', 'inputReadings must be a JSON object')
  }

  const missing = [...ai4iFields].filter((field) => !Object.hasOwn(value, field))
  const unknown = Object.keys(value).filter((field) => !ai4iFields.has(field))
  if (missing.length || unknown.length) {
    throw new ApiError(400, 'INVALID_PREDICTION_INPUT', 'inputReadings must contain exactly the AI4I model features', {
      missing,
      unknown
    })
  }

  if (typeof value.type !== 'string' || !['L', 'M', 'H'].includes(value.type.trim().toUpperCase())) {
    throw new ApiError(400, 'INVALID_PREDICTION_INPUT', 'type must be one of L, M, or H')
  }

  const normalized = { type: value.type.trim().toUpperCase() }
  for (const field of ai4iNumericFields) {
    if (typeof value[field] !== 'number' || !Number.isFinite(value[field]) || value[field] < 0) {
      throw new ApiError(400, 'INVALID_PREDICTION_INPUT', `${field} must be a finite non-negative number`)
    }
    normalized[field] = value[field]
  }

  if (normalized.airTemperatureK <= 0 || normalized.processTemperatureK <= normalized.airTemperatureK) {
    throw new ApiError(400, 'INVALID_PREDICTION_INPUT', 'Temperatures must be positive Kelvin values and process temperature must exceed air temperature')
  }
  return normalized
}

const riskLevelFor = (probability) => (
  probability >= 0.5 ? 'Critical'
    : probability >= 0.2 ? 'High'
      : probability >= 0.05 ? 'Medium'
        : 'Low'
)

router.post('/ml/:motorId', asyncHandler(async (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    throw new ApiError(400, 'INVALID_PREDICTION_INPUT', 'Request body must be a JSON object')
  }
  const unknown = Object.keys(req.body).filter((field) => field !== 'inputReadings')
  if (unknown.length || !Object.hasOwn(req.body, 'inputReadings')) {
    throw new ApiError(400, 'INVALID_PREDICTION_INPUT', 'Request body must contain only inputReadings')
  }

  const inputReadings = validateAi4iReadings(req.body.inputReadings)
  const motor = await Motor.findOne({ Motor_ID: req.params.motorId }).lean()
  if (!motor) throw new ApiError(404, 'MOTOR_NOT_FOUND', 'Motor was not found')

  const inference = await runAi4iPrediction(inputReadings)
  const riskLevel = riskLevelFor(inference.failureProbability)
  const recommendation = inference.predictedStatus === 'Failure'
    ? 'The model predicts a machine-failure class; review the readings and arrange a qualified inspection.'
    : riskLevel === 'Low'
      ? 'The model predicts no machine failure at the current decision threshold; continue normal monitoring.'
      : 'The model predicts no failure, but the estimated probability warrants closer monitoring.'

  const prediction = await Prediction.create({
    motorId: motor.Motor_ID,
    motorName: motor.name,
    location: motor.location,
    plant: motor.plant,
    source: 'uci-ai4i-2020-rf',
    riskLevel,
    failureProbability: inference.failureProbability,
    decisionThreshold: inference.decisionThreshold,
    predictedStatus: inference.predictedStatus,
    modelVersion: inference.modelVersion,
    inputReadings: inference.inputReadings,
    motorTelemetry: {
      Temperature: motor.Temperature,
      Vibration: motor.Vibration,
      RPM: motor.RPM,
      Voltage: motor.Voltage,
      Current: motor.Current,
      Health: motor.Health
    },
    inputWarnings: inference.inputWarnings,
    recommendation,
    evaluatedAt: new Date()
  })

  await createPredictionAlert(prediction)

  return sendSuccess(res, 201, prediction, {
    modelName: 'Calibrated Random Forest',
    modelVersion: inference.modelVersion,
    probabilityScale: '0-1',
    decisionThreshold: inference.decisionThreshold
  })
}))

router.post('/rule-based/:motorId', asyncHandler(async (req, res) => {
  const motor = await Motor.findOne({ Motor_ID: req.params.motorId }).lean()
  if (!motor) throw new ApiError(404, 'MOTOR_NOT_FOUND', 'Motor was not found')

  const assessment = evaluateMotorRules(motor)
  const prediction = await Prediction.create({
    motorId: motor.Motor_ID,
    motorName: motor.name,
    location: motor.location,
    plant: motor.plant,
    source: 'rule-based-demo',
    riskLevel: assessment.riskLevel,
    findings: assessment.findings,
    recommendation: assessment.recommendation,
    evaluatedAt: new Date()
  })

  return sendSuccess(res, 201, prediction, {
    notice: 'Rule-based demo assessment only; no trained ML model, accuracy, failure probability, or remaining-useful-life estimate is provided.'
  })
}))

router.use('/', createCrudRouter({
  Model: Prediction,
  filters: ['motorId', 'source', 'riskLevel'],
  searchFields: ['motorId', 'motorName', 'location', 'plant'],
  methods: ['list', 'read', 'delete']
}))

export default router