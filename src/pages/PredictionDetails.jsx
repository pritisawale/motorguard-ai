import { useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  FiArrowLeft,
  FiCpu,
  FiAlertTriangle,
  FiActivity,
  FiClock,
  FiShield,
  FiTool,
  FiTrendingUp,
  FiBarChart2,
  FiCheckCircle,
  FiAlertCircle,
  FiZap,
} from 'react-icons/fi'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { getPredictionByMotorId } from '../data/predictions.js'

export default function PredictionDetails() {
  const { motorId } = useParams()
  const navigate = useNavigate()

  // Fetch prediction details by motor ID
  const pred = useMemo(() => getPredictionByMotorId(motorId), [motorId])

  if (!pred) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-up">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-status-critical/10 text-status-critical">
          <FiAlertCircle size={32} />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-ink-primary">Prediction Record Not Found</h2>
        <p className="mt-1 text-xs text-ink-secondary max-w-sm">
          No prediction model outputs found for motor ID "<span className="font-mono text-accent-cyan">{motorId}</span>".
        </p>
        <button
          onClick={() => navigate('/predictions')}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-surface border border-border px-4 py-2 text-xs font-semibold text-ink-primary hover:bg-surface-light"
        >
          <FiArrowLeft size={16} />
          Back to Predictions
        </button>
      </div>
    )
  }

  const riskBadge =
    pred.riskLevel === 'Low'
      ? 'bg-status-healthy/10 text-status-healthy border-status-healthy/20'
      : pred.riskLevel === 'Medium'
      ? 'bg-status-warning/10 text-status-warning border-status-warning/20'
      : pred.riskLevel === 'High'
      ? 'bg-orange-500/10 text-orange-400 border-orange-500/20'
      : 'bg-status-critical/10 text-status-critical border-status-critical/20'

  return (
    <div className="space-y-6 animate-fade-up">
      {/* TOP NAVIGATION */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/predictions')}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink-primary hover:border-border-light hover:bg-surface-light transition-all"
        >
          <FiArrowLeft size={16} />
          Back to Predictions
        </button>
        <span className="text-xs text-ink-muted">
          Model: <span className="font-mono text-accent-cyan">MotorGuard RUL-v2.4</span>
        </span>
      </div>

      {/* HEADER CARD */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-cyan to-accent-blue text-base-900 shadow-glow">
              <FiCpu size={24} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-sm font-bold text-accent-cyan">{pred.motorId}</span>
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${riskBadge}`}>
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      pred.riskLevel === 'Low'
                        ? 'bg-status-healthy'
                        : pred.riskLevel === 'Medium'
                        ? 'bg-status-warning'
                        : pred.riskLevel === 'High'
                        ? 'bg-orange-500'
                        : 'bg-status-critical animate-ping'
                    }`}
                  />
                  {pred.riskLevel} Risk
                </span>
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold text-ink-primary sm:text-3xl">{pred.motorName}</h1>
              <p className="mt-0.5 text-xs text-ink-secondary">
                {pred.location} • <span className="text-ink-muted">{pred.plant}</span>
              </p>
            </div>
          </div>

          {/* Model Confidence Badge */}
          <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-base/60 p-3.5 shrink-0">
            <FiShield size={20} className="text-accent-cyan" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">AI Model Confidence</p>
              <p className="font-mono text-lg font-bold text-accent-cyan">{pred.confidence}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* KEY PREDICTION METRICS (4 CARDS) */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
        {/* Failure Probability */}
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <span className="text-xs font-medium text-ink-secondary">Failure Probability</span>
          <p
            className={`mt-2 font-mono text-2xl font-bold sm:text-3xl ${
              pred.failureProbability > 50
                ? 'text-status-critical'
                : pred.failureProbability > 20
                ? 'text-status-warning'
                : 'text-status-healthy'
            }`}
          >
            {pred.failureProbability}%
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">Calculated risk ratio</p>
        </div>

        {/* Remaining Useful Life */}
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <span className="text-xs font-medium text-ink-secondary">Remaining Useful Life</span>
          <p
            className={`mt-2 font-mono text-2xl font-bold sm:text-3xl ${
              pred.rulDays <= 14 ? 'text-status-critical' : pred.rulDays <= 60 ? 'text-status-warning' : 'text-accent-cyan'
            }`}
          >
            {pred.rul}
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">Estimated operational buffer</p>
        </div>

        {/* Health Score */}
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <span className="text-xs font-medium text-ink-secondary">Health Score</span>
          <p
            className={`mt-2 font-mono text-2xl font-bold sm:text-3xl ${
              pred.healthScore >= 85
                ? 'text-status-healthy'
                : pred.healthScore >= 60
                ? 'text-status-warning'
                : 'text-status-critical'
            }`}
          >
            {pred.healthScore}%
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">Condition index score</p>
        </div>

        {/* Model Confidence */}
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <span className="text-xs font-medium text-ink-secondary">Model Confidence</span>
          <p className="mt-2 font-mono text-2xl font-bold text-accent-cyan sm:text-3xl">{pred.confidence}%</p>
          <p className="mt-1 text-[11px] text-ink-muted">Bayesian accuracy factor</p>
        </div>
      </div>

      {/* SENSOR CONTRIBUTION & KEY RISK FACTORS GRID */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* SENSOR CONTRIBUTION TO RISK */}
        <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-ink-primary flex items-center gap-2 border-b border-border pb-3">
              <FiBarChart2 className="text-accent-cyan" size={18} />
              Sensor Contribution to Risk
            </h2>
            <p className="mt-2 text-xs text-ink-secondary">
              Relative weighting of sensor anomaly signatures driving failure prediction
            </p>

            {/* Horizontal Bar Chart Visualization */}
            <div className="mt-5 space-y-3.5">
              {pred.sensorContributions.map((sensor) => (
                <div key={sensor.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink-primary">{sensor.name}</span>
                    <span className="font-mono font-bold text-ink-secondary">{sensor.weight}% Contribution</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-base">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${sensor.weight}%`, backgroundColor: sensor.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-border/80 bg-base/50 p-3 text-[11px] text-ink-muted">
            Telemetry features evaluated: Temperature slope, vibration frequency harmonics, and current draw stability.
          </div>
        </div>

        {/* KEY RISK FACTORS */}
        <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-ink-primary flex items-center gap-2 border-b border-border pb-3">
              <FiAlertTriangle className="text-status-warning" size={18} />
              Key Risk Factors
            </h2>
            <p className="mt-2 text-xs text-ink-secondary">Identified physical anomalies contributing to degradation</p>

            <div className="mt-4 space-y-3">
              {pred.riskFactors.map((factor, idx) => (
                <div key={idx} className="rounded-xl border border-border/80 bg-base/60 p-3.5 transition-colors hover:border-border-light">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink-primary">{factor.factor}</span>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        factor.severity === 'Critical'
                          ? 'bg-status-critical/15 text-status-critical'
                          : factor.severity === 'High'
                          ? 'bg-orange-500/15 text-orange-400'
                          : 'bg-status-warning/15 text-status-warning'
                      }`}
                    >
                      {factor.severity}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ink-secondary leading-snug">{factor.explanation}</p>
                  <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-mono text-accent-cyan">
                    Sensor: {factor.sensor}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* HEALTH TREND CHART */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm">
        <div className="border-b border-border pb-4">
          <h2 className="font-display text-base font-semibold text-ink-primary flex items-center gap-2">
            <FiTrendingUp className="text-accent-cyan" size={18} />
            Historical Health Trend (35 Days)
          </h2>
          <p className="text-xs text-ink-secondary">Historical degradation curve showing health score progression</p>
        </div>

        <div className="mt-6 h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={pred.healthTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="healthGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  borderColor: '#334155',
                  borderRadius: '0.75rem',
                  color: '#F8FAFC',
                  fontSize: '12px',
                }}
                formatter={(val, name) => [
                  `${val}%`,
                  name === 'healthScore' ? 'Health Score' : 'Failure Probability',
                ]}
              />
              <Area type="monotone" dataKey="healthScore" stroke="#22D3EE" strokeWidth={2.5} fill="url(#healthGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* RECOMMENDED ACTION CARD */}
      <div className="rounded-2xl border border-accent-cyan/30 bg-gradient-to-r from-accent-cyan/10 to-accent-blue/10 p-5 sm:p-6 shadow-glow">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-cyan/20 text-accent-cyan">
              <FiTool size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-accent-cyan">Recommended Action</p>
                <span className="rounded bg-status-critical/20 px-2 py-0.5 text-[10px] font-semibold text-status-critical">
                  Priority: {pred.recommendation.priority}
                </span>
              </div>
              <p className="mt-1 text-sm font-medium text-ink-primary leading-relaxed">
                {pred.recommendation.actionText}
              </p>
              <p className="mt-2 text-xs text-ink-secondary">
                Suggested Maintenance: <span className="font-semibold text-ink-primary">{pred.recommendation.suggestedMaintenance}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
