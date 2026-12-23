import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FiCpu,
  FiAlertTriangle,
  FiActivity,
  FiTrendingUp,
  FiSearch,
  FiFilter,
  FiArrowUpRight,
  FiShield,
  FiX,
  FiBarChart2,
  FiChevronDown,
} from 'react-icons/fi'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts'
import { api } from '../services/api.js'
import { useApiCollection } from '../hooks/useApiCollection.js'
import ApiNotice from '../components/common/ApiNotice.jsx'
import { mapPrediction } from '../utils/apiMappers.js'

const RISK_COLORS = { Low: '#10B981', Medium: '#F59E0B', High: '#F97316', Critical: '#EF4444' }
const AI4I_NUMERIC_FIELDS = [
  ['airTemperatureK', 'Air temperature [K]'],
  ['processTemperatureK', 'Process temperature [K]'],
  ['rotationalSpeedRpm', 'Rotational speed [rpm]'],
  ['torqueNm', 'Torque [Nm]'],
  ['toolWearMin', 'Tool wear [min]'],
]
const EMPTY_AI4I_READINGS = {
  type: '',
  airTemperatureK: '',
  processTemperatureK: '',
  rotationalSpeedRpm: '',
  torqueNm: '',
  toolWearMin: '',
}

export default function PredictiveAnalytics() {
  const navigate = useNavigate()
  const { items: records, loading, error, reload } = useApiCollection('predictions')
  const { items: motors, loading: motorsLoading, error: motorsError, reload: reloadMotors } = useApiCollection('motors')
  const allPredictions = useMemo(() => records.map(mapPrediction), [records])
  const mlPredictions = useMemo(
    () => allPredictions.filter((prediction) => prediction.source === 'uci-ai4i-2020-rf'),
    [allPredictions],
  )
  const summary = useMemo(() => ({
    analyzedCount: new Set(mlPredictions.map((prediction) => prediction.motorId)).size,
    elevatedRiskCount: new Set(mlPredictions
      .filter((prediction) => ['High', 'Critical'].includes(prediction.riskLevel))
      .map((prediction) => prediction.motorId)).size,
    predictionsGenerated: mlPredictions.length,
    riskDistribution: Object.entries(RISK_COLORS).map(([name, color]) => ({
      name,
      color,
      value: allPredictions.filter((prediction) => prediction.riskLevel === name).length,
    })),
  }), [allPredictions, mlPredictions])

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedRisk, setSelectedRisk] = useState('All')
  const [selectedMotorId, setSelectedMotorId] = useState('')
  const [inputReadings, setInputReadings] = useState(EMPTY_AI4I_READINGS)
  const [predictionError, setPredictionError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [latestPrediction, setLatestPrediction] = useState(null)

  const handlePredictionSubmit = async (event) => {
    event.preventDefault()
    setPredictionError(null)

    if (!selectedMotorId) {
      setPredictionError({ message: 'Select a registered motor before requesting an ML prediction.' })
      return
    }

    const missingFields = [
      ...(!inputReadings.type ? ['Type'] : []),
      ...AI4I_NUMERIC_FIELDS
        .filter(([field]) => inputReadings[field] === '')
        .map(([, label]) => label),
    ]
    if (missingFields.length) {
      setPredictionError({ message: `Enter all required AI4I inputs: ${missingFields.join(', ')}.` })
      return
    }

    const normalizedReadings = { type: inputReadings.type }
    for (const [field, label] of AI4I_NUMERIC_FIELDS) {
      const value = Number(inputReadings[field])
      if (!Number.isFinite(value) || value < 0) {
        setPredictionError({ message: `${label} must be a finite, non-negative number.` })
        return
      }
      normalizedReadings[field] = value
    }
    if (
      normalizedReadings.airTemperatureK <= 0
      || normalizedReadings.processTemperatureK <= normalizedReadings.airTemperatureK
    ) {
      setPredictionError({
        message: 'Temperatures must be positive Kelvin values and process temperature must exceed air temperature.',
      })
      return
    }

    setSubmitting(true)
    try {
      const response = await api.predictions.predictWithModel(selectedMotorId, normalizedReadings)
      setLatestPrediction(response.data)
      await reload()
    } catch (requestError) {
      setPredictionError(requestError)
    } finally {
      setSubmitting(false)
    }
  }

  // Filtered predictions
  const filteredPredictions = useMemo(() => {
    return allPredictions.filter((item) => {
      const matchesSearch =
        item.motorId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.motorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.primaryRiskFactor.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesRisk = selectedRisk === 'All' || item.riskLevel === selectedRisk

      return matchesSearch && matchesRisk
    })
  }, [allPredictions, searchQuery, selectedRisk])

  return (
    <div className="space-y-6 animate-fade-up">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
              Predictive Maintenance
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-cyan/30 bg-accent-cyan/10 px-3 py-1 text-xs font-semibold text-accent-cyan">
              Trained AI4I Model
            </span>
          </div>
          <p className="mt-1 text-xs text-ink-secondary sm:text-sm">
            Run failure predictions using explicit AI4I model inputs. Existing motor telemetry is never substituted for missing model features.
          </p>
        </div>
      </div>

      <ApiNotice loading={loading} error={error} onRetry={reload} />

      <form onSubmit={handlePredictionSubmit} className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm">
        <div className="border-b border-border pb-4">
          <h2 className="font-display text-base font-semibold text-ink-primary">Run an ML Failure Prediction</h2>
          <p className="mt-1 text-xs text-ink-secondary">
            Select a stored motor for association, then enter all six AI4I model features from the same observation.
          </p>
        </div>

        <ApiNotice loading={motorsLoading} error={motorsError} onRetry={reloadMotors} />

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="prediction-motor" className="mb-1 block text-xs font-medium text-ink-secondary">Stored Motor</label>
            <select
              id="prediction-motor"
              value={selectedMotorId}
              onChange={(event) => setSelectedMotorId(event.target.value)}
              disabled={motorsLoading || Boolean(motorsError)}
              className="w-full rounded-lg border border-border bg-base p-2 text-xs text-ink-primary disabled:opacity-60"
            >
              <option value="">Select a registered motor</option>
              {motors.map((motor) => (
                <option key={motor.Motor_ID} value={motor.Motor_ID}>
                  {motor.Motor_ID} — {motor.name}
                </option>
              ))}
            </select>
            {!motorsLoading && !motorsError && motors.length === 0 && (
              <p className="mt-1 text-[11px] text-status-warning">Register a motor in Motor Fleet before predicting.</p>
            )}
          </div>
          <div>
            <label htmlFor="ai4i-type" className="mb-1 block text-xs font-medium text-ink-secondary">Product type</label>
            <select
              id="ai4i-type"
              value={inputReadings.type}
              onChange={(event) => setInputReadings({ ...inputReadings, type: event.target.value })}
              className="w-full rounded-lg border border-border bg-base p-2 text-xs text-ink-primary"
            >
              <option value="">Select L, M, or H</option>
              <option value="L">L — Low</option>
              <option value="M">M — Medium</option>
              <option value="H">H — High</option>
            </select>
          </div>
          {AI4I_NUMERIC_FIELDS.map(([field, label]) => (
            <div key={field}>
              <label htmlFor={`ai4i-${field}`} className="mb-1 block text-xs font-medium text-ink-secondary">{label}</label>
              <input
                id={`ai4i-${field}`}
                type="number"
                min="0"
                step="any"
                value={inputReadings[field]}
                onChange={(event) => setInputReadings({ ...inputReadings, [field]: event.target.value })}
                className="w-full rounded-lg border border-border bg-base p-2 text-xs text-ink-primary"
              />
            </div>
          ))}
        </div>

        <p className="mt-3 text-[11px] text-ink-muted">
          Required model fields: Type, Air temperature [K], Process temperature [K], Rotational speed [rpm], Torque [Nm], Tool wear [min].
        </p>
        {predictionError && <div className="mt-3"><ApiNotice error={predictionError} /></div>}

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[11px] text-ink-muted">Model probabilities are returned on a 0–1 scale and shown below as a percentage.</span>
          <button
            type="submit"
            disabled={submitting || motorsLoading || Boolean(motorsError) || motors.length === 0}
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent-cyan to-accent-blue px-4 py-2.5 text-xs font-semibold text-base-900 shadow-glow disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Evaluating...' : 'Predict Failure'}
          </button>
        </div>
      </form>

      {latestPrediction && (
        <div role="status" className="rounded-2xl border border-accent-cyan/30 bg-accent-cyan/5 p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-accent-cyan">Latest Model Result</p>
              <p className="mt-1 font-display text-xl font-bold text-ink-primary">
                {latestPrediction.predictedStatus}
              </p>
              <p className="text-xs text-ink-secondary">
                Motor {latestPrediction.motorId} · threshold {(latestPrediction.decisionThreshold * 100).toFixed(2)}%
              </p>
            </div>
            <div className="rounded-xl border border-border bg-base/60 px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">Failure probability</p>
              <p className="font-mono text-2xl font-bold text-accent-cyan">
                {(latestPrediction.failureProbability * 100).toFixed(2)}%
              </p>
            </div>
          </div>
          {latestPrediction.inputWarnings?.length > 0 && (
            <p className="mt-3 text-xs text-status-warning">
              Outside training data range: {latestPrediction.inputWarnings.join(', ')}
            </p>
          )}
        </div>
      )}

      {/* SUMMARY CARDS GRID (4 CARDS) */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
        {/* Motors Analyzed */}
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Motors Analyzed</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-light text-accent-cyan">
              <FiCpu size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink-primary sm:text-3xl">
              {loading || error ? '—' : summary.analyzedCount}
            </span>
            <span className="text-[11px] font-medium text-ink-muted">With ML results</span>
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">Unique motors with a trained-model prediction</p>
        </div>

        {/* High Risk Motors */}
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">High Risk Motors</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-status-critical/10 text-status-critical">
              <FiAlertTriangle size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-status-critical sm:text-3xl">
              {loading || error ? '—' : summary.elevatedRiskCount}
            </span>
            <span className="text-[11px] font-medium text-status-critical animate-pulse">ML assessments</span>
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">Unique motors at high or critical model risk</p>
        </div>

        {/* Assessment Source */}
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Assessment Type</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-status-healthy/10 text-status-healthy">
              <FiActivity size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-xl font-bold text-status-healthy sm:text-2xl">
              Calibrated RF
            </span>
            <span className="text-[11px] font-medium text-status-healthy">UCI AI4I</span>
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">Historical rule-based records are labeled separately</p>
        </div>

        {/* Predictions Generated */}
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Predictions Generated</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-blue/10 text-accent-blue">
              <FiTrendingUp size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink-primary sm:text-3xl">
              {loading || error ? '—' : summary.predictionsGenerated}
            </span>
            <span className="text-[11px] font-medium text-accent-cyan">Stored records</span>
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">Evaluations are requested explicitly</p>
        </div>
      </div>

      {/* RISK DISTRIBUTION CHART SECTION */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-1 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-ink-primary flex items-center gap-2">
              <FiBarChart2 className="text-accent-cyan" size={18} />
              Fleet Risk Distribution
            </h2>
            <p className="text-xs text-ink-secondary">Risk levels from stored model and rule-based records</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            {summary.riskDistribution.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-ink-secondary">{item.name}:</span>
                <span className="font-bold text-ink-primary font-mono">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recharts Bar Chart */}
        <div className="mt-6 h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={summary.riskDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  borderColor: '#334155',
                  borderRadius: '0.75rem',
                  color: '#F8FAFC',
                  fontSize: '12px',
                }}
                formatter={(val) => [`${val} Motors`, 'Fleet Units']}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {summary.riskDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* MOTOR RISK ASSESSMENT TABLE */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-4 border-b border-border pb-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-ink-primary flex items-center gap-2">
              <FiShield className="text-accent-cyan" size={18} />
              Motor Risk Assessment
            </h2>
            <p className="text-xs text-ink-secondary">Model outputs and any historical rule-based records stored by the backend</p>
          </div>

          {/* Search & Risk Filter */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Search Bar */}
            <div className="relative w-full sm:w-64">
              <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" size={15} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Motor ID or factor..."
                className="w-full rounded-xl border border-border bg-base py-2 pl-9 pr-8 text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary"
                >
                  <FiX size={13} />
                </button>
              )}
            </div>

            {/* Risk Filter Select */}
            <div className="relative">
              <select
                value={selectedRisk}
                onChange={(e) => setSelectedRisk(e.target.value)}
                className="appearance-none rounded-xl border border-border bg-base py-2 pl-3 pr-8 text-xs font-medium text-ink-primary focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20"
              >
                <option value="All">All Risk Levels</option>
                <option value="Low">Low Risk</option>
                <option value="Medium">Medium Risk</option>
                <option value="High">High Risk</option>
                <option value="Critical">Critical Risk</option>
              </select>
              <FiChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted" size={14} />
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="mt-4 overflow-x-auto scrollbar-thin">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-border bg-base/60 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="py-3.5 pl-4 pr-3 sm:pl-6">Motor ID</th>
                <th className="px-3 py-3.5">Motor Name</th>
                <th className="px-3 py-3.5">Assessment Source</th>
                <th className="px-3 py-3.5">Predicted Status</th>
                <th className="px-3 py-3.5">Failure Probability</th>
                <th className="px-3 py-3.5">Risk Level</th>
                <th className="px-3 py-3.5">Evaluated</th>
                <th className="py-3.5 pl-3 pr-4 text-right sm:pr-6">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 font-medium text-ink-primary">
              {loading ? (
                <tr><td colSpan={8} className="py-12 text-center text-ink-muted">Loading predictions...</td></tr>
              ) : error ? (
                <tr><td colSpan={8} className="py-12 text-center text-status-critical">Prediction records are unavailable.</td></tr>
              ) : filteredPredictions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-ink-muted">
                    {allPredictions.length ? 'No predictions match the selected search or filter.' : 'No predictions are stored yet.'}
                  </td>
                </tr>
              ) : (
                filteredPredictions.map((pred) => {
                  const riskBadge =
                    pred.riskLevel === 'Low'
                      ? 'bg-status-healthy/10 text-status-healthy border-status-healthy/20'
                      : pred.riskLevel === 'Medium'
                      ? 'bg-status-warning/10 text-status-warning border-status-warning/20'
                      : pred.riskLevel === 'High'
                      ? 'bg-orange-500/10 text-orange-400 border-orange-500/20'
                      : 'bg-status-critical/10 text-status-critical border-status-critical/20'

                  return (
                    <tr key={pred.id} className="group transition-colors hover:bg-surface-light/50">
                      {/* Motor ID */}
                      <td className="py-4 pl-4 pr-3 font-mono font-bold text-accent-cyan sm:pl-6">
                        {pred.motorId}
                      </td>

                      {/* Motor Name */}
                      <td className="px-3 py-4 font-semibold text-ink-primary">
                        <p>{pred.motorName}</p>
                        <p className="text-[10px] text-ink-muted">{pred.location}</p>
                      </td>

                      <td className="px-3 py-4 text-xs text-ink-secondary">
                        {pred.source === 'uci-ai4i-2020-rf' ? 'UCI AI4I Random Forest' : 'Rule-based demo'}
                      </td>

                      <td className="px-3 py-4">
                        <span className={`font-semibold ${pred.predictedStatus === 'Failure' ? 'text-status-critical' : pred.predictedStatus === 'No Failure' ? 'text-status-healthy' : 'text-ink-muted'}`}>
                          {pred.predictedStatus || 'Not applicable'}
                        </span>
                      </td>

                      <td className="px-3 py-4 font-mono text-ink-primary">
                        {Number.isFinite(pred.failureProbability) ? `${(pred.failureProbability * 100).toFixed(2)}%` : '—'}
                      </td>

                      {/* Risk Level */}
                      <td className="px-3 py-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${riskBadge}`}>
                          {pred.riskLevel}
                        </span>
                      </td>

                      <td className="px-3 py-4 text-xs text-ink-muted">{pred.evaluatedLabel}</td>

                      {/* Action */}
                      <td className="py-4 pl-3 pr-4 text-right sm:pr-6">
                        <button
                          onClick={() => navigate(`/predictions/${pred.motorId}`)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-base px-3 py-1.5 text-xs font-medium text-ink-primary transition-all hover:border-accent-cyan/50 hover:bg-accent-cyan/10 hover:text-accent-cyan"
                        >
                          <span>View Prediction</span>
                          <FiArrowUpRight size={14} />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
