const severityRank = { Low: 0, Medium: 1, High: 2, Critical: 3 }

export function evaluateMotorRules(motor) {
  const findings = []
  const checks = [
    {
      metric: 'Temperature',
      observedValue: motor.Temperature,
      thresholdValue: 80,
      criticalValue: 90,
      unit: '°C',
      direction: 'high'
    },
    {
      metric: 'Vibration',
      observedValue: motor.Vibration,
      thresholdValue: 4.5,
      criticalValue: 7,
      unit: 'mm/s',
      direction: 'high'
    },
    {
      metric: 'Health',
      observedValue: motor.Health,
      thresholdValue: 75,
      criticalValue: 40,
      unit: 'score',
      direction: 'low'
    }
  ]

  for (const check of checks) {
    const exceeded = check.direction === 'high'
      ? check.observedValue >= check.thresholdValue
      : check.observedValue <= check.thresholdValue
    if (!exceeded) continue

    const critical = check.direction === 'high'
      ? check.observedValue >= check.criticalValue
      : check.observedValue <= check.criticalValue
    const high = check.direction === 'high'
      ? check.observedValue >= (check.metric === 'Temperature' ? 85 : 5.5)
      : check.observedValue <= 60
    const severity = critical ? 'Critical' : high ? 'High' : 'Medium'
    const comparison = check.direction === 'high' ? 'at or above' : 'at or below'

    findings.push({
      metric: check.metric,
      observedValue: check.observedValue,
      thresholdValue: check.thresholdValue,
      severity,
      message: `${check.metric} is ${check.observedValue} ${check.unit}, ${comparison} the demo threshold of ${check.thresholdValue} ${check.unit}.`
    })
  }

  const riskLevel = findings.reduce((highest, finding) => (
    severityRank[finding.severity] > severityRank[highest] ? finding.severity : highest
  ), 'Low')

  const recommendation = riskLevel === 'Critical'
    ? 'Promptly review the flagged telemetry and follow site safety procedures.'
    : riskLevel === 'High'
      ? 'Schedule a qualified inspection of the flagged operating conditions.'
      : riskLevel === 'Medium'
        ? 'Review the flagged telemetry during the next planned inspection.'
        : 'No configured demo rule was triggered; continue normal monitoring.'

  return { riskLevel, findings, recommendation }
}