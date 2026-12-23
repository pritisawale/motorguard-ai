const relativeTime = (value) => {
  if (!value) return 'Not recorded'
  const elapsedSeconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000))
  if (!Number.isFinite(elapsedSeconds)) return 'Not recorded'
  if (elapsedSeconds < 60) return 'Just now'
  const minutes = Math.floor(elapsedSeconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  return `${Math.floor(hours / 24)} days ago`
}

const deriveMotorStatus = (health) => (
  health >= 85 ? 'Healthy' : health >= 60 ? 'Warning' : 'Critical'
)

export function mapMotor(record) {
  const temperature = Number(record.Temperature)
  const vibration = Number(record.Vibration)
  const rpm = Number(record.RPM)
  const healthScore = Number(record.Health)
  const updatedAt = record.updatedAt || record.createdAt
  const time = updatedAt ? new Date(updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Latest'

  return {
    ...record,
    id: record.Motor_ID,
    temperature,
    vibration,
    rpm,
    voltage: Number(record.Voltage),
    current: Number(record.Current),
    healthScore,
    status: record.status || deriveMotorStatus(healthScore),
    location: record.location || 'Location not recorded',
    plant: record.plant || 'Plant not recorded',
    lastUpdated: relativeTime(updatedAt),
    telemetryHistory: [{ time, temperature, vibration, rpm }],
  }
}

export function mapAlert(record) {
  return {
    ...record,
    id: record._id,
    alertId: record.alertId || record._id,
    motorName: record.motorName || 'Motor name not recorded',
    value: record.value === undefined ? 'Not recorded' : `${record.value}${record.unit ? ` ${record.unit}` : ''}`,
    threshold: record.threshold === undefined ? 'Not recorded' : `${record.threshold}${record.unit ? ` ${record.unit}` : ''}`,
    time: relativeTime(record.occurredAt || record.createdAt),
  }
}

export function mapMaintenanceRecord(record) {
  return {
    ...record,
    id: record.workOrderId || record._id,
    documentId: record._id,
    motorName: record.motorName || 'Motor name not recorded',
    technician: record.technician || 'Unassigned',
    scheduledDate: record.scheduledDate ? new Date(record.scheduledDate).toISOString().slice(0, 10) : 'Not scheduled',
    notes: record.notes || '',
  }
}

export function mapPrediction(record) {
  const findings = record.findings || []
  return {
    ...record,
    id: record._id,
    motorName: record.motorName || 'Motor name not recorded',
    location: record.location || 'Location not recorded',
    primaryRiskFactor: findings[0]?.message || (record.predictedStatus ? 'AI4I model prediction' : 'No configured demo rule was triggered'),
    recommendationText: record.recommendation,
    evaluatedLabel: relativeTime(record.evaluatedAt || record.createdAt),
  }
}