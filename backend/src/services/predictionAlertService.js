import Alert from '../models/Alert.js'

export async function createPredictionAlert(prediction) {
  if (
    prediction.predictedStatus !== 'Failure'
    || !(prediction.failureProbability > prediction.decisionThreshold)
  ) return null

  const sourcePredictionId = prediction._id
  const existingAlert = await Alert.findOne({ sourcePredictionId })
  if (existingAlert) return existingAlert

  const probabilityPercent = Number((prediction.failureProbability * 100).toFixed(2))
  const thresholdPercent = Number((prediction.decisionThreshold * 100).toFixed(2))

  try {
    return await Alert.create({
      sourcePredictionId,
      motorId: prediction.motorId,
      motorName: prediction.motorName,
      severity: prediction.riskLevel,
      type: 'ML Failure Prediction',
      description: `Predicted failure probability ${probabilityPercent}% exceeds the decision threshold ${thresholdPercent}%.`,
      value: probabilityPercent,
      threshold: thresholdPercent,
      unit: '%',
      status: 'Active',
      occurredAt: prediction.evaluatedAt
    })
  } catch (error) {
    if (error?.code !== 11000) throw error
    const duplicateAlert = await Alert.findOne({ sourcePredictionId })
    if (!duplicateAlert) throw error
    return duplicateAlert
  }
}
