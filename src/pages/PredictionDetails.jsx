import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  FiArrowLeft,
  FiCpu,
  FiAlertTriangle,
  FiClock,
  FiShield,
  FiTool,
  FiBarChart2,
  FiAlertCircle,
} from 'react-icons/fi'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { api } from '../services/api.js'
import ApiNotice from '../components/common/ApiNotice.jsx'

const riskStyles = {
  Low: 'bg-status-healthy/10 text-status-healthy border-status-healthy/20',
  Medium: 'bg-status-warning/10 text-status-warning border-status-warning/20',
  High: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  Critical: 'bg-status-critical/10 text-status-critical border-status-critical/20',
}

export default function PredictionDetails() {
  const { motorId } = useParams()
  const navigate = useNavigate()
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    api.predictions.list({ motorId, limit: 100 })
      .then((response) => {
        if (!cancelled) setPrediction(response.data[0] || null)
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [motorId, retryCount])

  if (loading || error) {
    return (
      <div className="space-y-4 animate-fade-up">
        <button onClick={() => navigate('/predictions')} className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink-primary hover:bg-surface-light">
          <FiArrowLeft size={16} /> Back to Assessments
        </button>
        <ApiNotice loading={loading} error={error} onRetry={() => setRetryCount((count) => count + 1)} />
      </div>
    )
  }

  if (!prediction) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-up">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-status-critical/10 text-status-critical">
          <FiAlertCircle size={32} />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-ink-primary">Assessment Not Found</h2>
        <p className="mt-1 max-w-sm text-xs text-ink-secondary">
          No stored rule-based assessment exists for motor <span className="font-mono text-accent-cyan">{motorId}</span>.
        </p>
        <button onClick={() => navigate('/predictions')} className="mt-6 inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-ink-primary hover:bg-surface-light">
          <FiArrowLeft size={16} /> Back to Assessments
        </button>
      </div>
    )
  }

  const isMlPrediction = prediction.source === 'uci-ai4i-2020-rf'
  const findings = prediction.findings || []
  const chartData = isMlPrediction
    ? [{
      metric: 'Failure probability',
      observed: prediction.failureProbability * 100,
      threshold: prediction.decisionThreshold * 100,
    }]
    : findings.map((finding) => ({
      metric: finding.metric,
      observed: finding.observedValue,
      threshold: finding.thresholdValue,
    }))
  const readingLabels = {
    type: 'Product type',
    airTemperatureK: 'Air temperature [K]',
    processTemperatureK: 'Process temperature [K]',
    rotationalSpeedRpm: 'Rotational speed [rpm]',
    torqueNm: 'Torque [Nm]',
    toolWearMin: 'Tool wear [min]',
  }
  const evaluatedAt = prediction.evaluatedAt
    ? new Date(prediction.evaluatedAt).toLocaleString()
    : 'Not recorded'

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate('/predictions')} className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink-primary hover:border-border-light hover:bg-surface-light transition-all">
          <FiArrowLeft size={16} /> Back to Assessments
        </button>
        <span className="text-xs text-ink-muted">Source: <span className="font-mono text-accent-cyan">{prediction.source}</span></span>
      </div>

      <div role="note" className="rounded-xl border border-accent-cyan/20 bg-accent-cyan/5 px-4 py-3 text-xs text-ink-secondary">
        {isMlPrediction
          ? 'UCI AI4I trained-model output based only on the explicit AI4I readings stored with this prediction. It is an estimate, not a guarantee of machine condition.'
          : 'Rule-based demo assessment only. This record is not produced by a trained ML model and does not include a model failure probability.'}
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-cyan to-accent-blue text-base-900 shadow-glow">
              <FiCpu size={24} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-sm font-bold text-accent-cyan">{prediction.motorId}</span>
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${riskStyles[prediction.riskLevel] || riskStyles.Low}`}>
                  {prediction.riskLevel} Risk
                </span>
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold text-ink-primary sm:text-3xl">{prediction.motorName || 'Motor name not recorded'}</h1>
              <p className="mt-0.5 text-xs text-ink-secondary">{prediction.location || 'Location not recorded'} · {prediction.plant || 'Plant not recorded'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-base/60 p-3.5 shrink-0">
            <FiShield size={20} className="text-accent-cyan" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">Assessment Method</p>
              <p className="font-mono text-sm font-bold text-accent-cyan">
                {isMlPrediction ? 'Calibrated Random Forest' : 'Rule-based demo'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <span className="text-xs font-medium text-ink-secondary">Risk Level</span>
          <p className="mt-2 font-mono text-2xl font-bold text-ink-primary">{prediction.riskLevel}</p>
          <p className="mt-1 text-[11px] text-ink-muted">Configured threshold rules</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <span className="text-xs font-medium text-ink-secondary">{isMlPrediction ? 'Predicted Status' : 'Triggered Findings'}</span>
          <p className="mt-2 font-mono text-2xl font-bold text-accent-cyan">
            {isMlPrediction ? prediction.predictedStatus : findings.length}
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">{isMlPrediction ? 'Returned by the trained classifier' : 'Stored for this assessment'}</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <span className="text-xs font-medium text-ink-secondary">{isMlPrediction ? 'Failure Probability' : 'Model Status'}</span>
          <p className="mt-2 font-mono text-base font-bold text-ink-primary">
            {isMlPrediction ? `${(prediction.failureProbability * 100).toFixed(2)}%` : 'No ML model'}
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">
            {isMlPrediction ? `Decision threshold ${(prediction.decisionThreshold * 100).toFixed(2)}%` : 'Demo rules only'}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <span className="text-xs font-medium text-ink-secondary">Evaluated</span>
          <p className="mt-2 text-sm font-semibold text-ink-primary">{evaluatedAt}</p>
          <p className="mt-1 text-[11px] text-ink-muted">Backend record time</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm">
          <h2 className="flex items-center gap-2 border-b border-border pb-3 font-display text-base font-semibold text-ink-primary">
            <FiAlertTriangle className="text-status-warning" size={18} />
            {isMlPrediction ? 'AI4I Model Inputs' : 'Triggered Rule Findings'}
          </h2>
          {isMlPrediction && prediction.inputReadings ? (
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {Object.entries(readingLabels).map(([field, label]) => (
                <div key={field} className="rounded-xl border border-border/80 bg-base/60 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">{label}</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-ink-primary">{prediction.inputReadings[field]}</p>
                </div>
              ))}
            </div>
          ) : !isMlPrediction && findings.length ? (
            <div className="mt-4 space-y-3">
              {findings.map((finding) => (
                <div key={finding.metric} className="rounded-xl border border-border/80 bg-base/60 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-ink-primary">{finding.metric}</span>
                    <span className="rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-status-warning">{finding.severity}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink-secondary">{finding.message}</p>
                  <p className="mt-2 font-mono text-[11px] text-ink-muted">Observed {finding.observedValue} · threshold {finding.thresholdValue}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-xl border border-border/80 bg-base/50 p-4 text-xs text-ink-secondary">
              {isMlPrediction ? 'AI4I input readings are not available in this record.' : 'No configured demo threshold rule was triggered for this assessment.'}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm">
          <h2 className="flex items-center gap-2 border-b border-border pb-3 font-display text-base font-semibold text-ink-primary">
            <FiBarChart2 className="text-accent-cyan" size={18} />
            {isMlPrediction ? 'Failure Probability vs Decision Threshold' : 'Observed Values vs Rule Thresholds'}
          </h2>
          <p className="mt-2 text-xs text-ink-secondary">
            {isMlPrediction ? 'Values are displayed as percentages using the model output and its saved classification threshold.' : 'Only measurements recorded in triggered findings are shown.'}
          </p>
          {chartData.length ? (
            <div className="mt-5 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="metric" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '0.75rem', color: '#F8FAFC', fontSize: '12px' }}
                    formatter={(value, name) => [isMlPrediction ? `${Number(value).toFixed(2)}%` : value, name]}
                  />
                  <Bar dataKey="observed" name="Observed" fill="#22D3EE" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="threshold" name="Rule threshold" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="mt-5 py-12 text-center text-xs text-ink-muted">No threshold measurements to chart.</p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-accent-cyan/30 bg-gradient-to-r from-accent-cyan/10 to-accent-blue/10 p-5 sm:p-6 shadow-glow">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-cyan/20 text-accent-cyan">
              <FiTool size={20} />
            </div>
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-cyan">
                <FiClock size={14} /> {isMlPrediction ? 'Model Recommendation' : 'Rule-Based Recommendation'}
              </p>
              <p className="mt-1 text-sm font-medium leading-relaxed text-ink-primary">{prediction.recommendation}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
