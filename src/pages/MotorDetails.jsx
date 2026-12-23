import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  FiArrowLeft,
  FiCpu,
  FiThermometer,
  FiActivity,
  FiRotateCw,
  FiZap,
  FiRadio,
  FiCheckCircle,
  FiAlertTriangle,
  FiAlertCircle,
  FiShield,
  FiClock,
  FiTool,
  FiTrendingUp,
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
import { api } from '../services/api.js'
import ApiNotice from '../components/common/ApiNotice.jsx'
import { mapMotor } from '../utils/apiMappers.js'

export default function MotorDetails() {
  const { motorId } = useParams()
  const navigate = useNavigate()

  const [motor, setMotor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [retryCount, setRetryCount] = useState(0)
  const [activeMetric, setActiveMetric] = useState('temperature') // 'temperature', 'vibration', 'rpm'

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    api.motors.get(motorId)
      .then((response) => { if (!cancelled) setMotor(mapMotor(response.data)) })
      .catch((requestError) => { if (!cancelled) setError(requestError) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [motorId, retryCount])

  if (loading || error) {
    return (
      <div className="space-y-4 animate-fade-up">
        <button onClick={() => navigate('/motors')} className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink-primary hover:bg-surface-light">
          <FiArrowLeft size={16} /> Back to Motors
        </button>
        <ApiNotice loading={loading} error={error} onRetry={() => setRetryCount((count) => count + 1)} />
      </div>
    )
  }

  if (!motor) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-up">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-status-critical/10 text-status-critical">
          <FiAlertCircle size={32} />
        </div>
            <h2 className="mt-4 font-display text-xl font-bold text-ink-primary">Motor Not Found</h2>
        <p className="mt-1 text-xs text-ink-secondary max-w-sm">
          No industrial motor matching ID "<span className="font-mono text-accent-cyan">{motorId}</span>" was found in the fleet registry.
        </p>
        <button
          onClick={() => navigate('/motors')}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-surface border border-border px-4 py-2 text-xs font-semibold text-ink-primary hover:bg-surface-light"
        >
          <FiArrowLeft size={16} />
          Back to Motor Fleet
        </button>
      </div>
    )
  }

  // Color config based on metric
  const metricConfigs = {
    temperature: { label: 'Temperature', unit: '°C', color: '#22D3EE', key: 'temperature' },
    vibration: { label: 'Vibration', unit: 'mm/s', color: '#F59E0B', key: 'vibration' },
    rpm: { label: 'RPM Speed', unit: 'RPM', color: '#3B82F6', key: 'rpm' },
  }
  const currentMetric = metricConfigs[activeMetric]

  return (
    <div className="space-y-6 animate-fade-up">
      {/* TOP BAR & BACK BUTTON */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          onClick={() => navigate('/motors')}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink-primary hover:border-border-light hover:bg-surface-light transition-all w-fit"
        >
          <FiArrowLeft size={16} />
          Back to Motors
        </button>
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <FiClock size={14} className="text-accent-cyan" />
          <span>Last telemetry update: {motor.lastUpdated}</span>
        </div>
      </div>

      {/* HEADER SECTION */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-cyan to-accent-blue text-base-900 shadow-glow">
              <FiCpu size={24} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-sm font-bold text-accent-cyan">{motor.id}</span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    motor.status === 'Healthy'
                      ? 'bg-status-healthy/10 text-status-healthy border-status-healthy/20'
                      : motor.status === 'Warning'
                      ? 'bg-status-warning/10 text-status-warning border-status-warning/20'
                      : 'bg-status-critical/10 text-status-critical border-status-critical/20'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      motor.status === 'Healthy'
                        ? 'bg-status-healthy animate-pulse-dot'
                        : motor.status === 'Warning'
                        ? 'bg-status-warning'
                        : 'bg-status-critical animate-ping'
                    }`}
                  />
                  {motor.status}
                </span>
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold text-ink-primary sm:text-3xl">{motor.name}</h1>
              <p className="mt-0.5 text-xs text-ink-secondary">
                {motor.location} • <span className="text-ink-muted">{motor.plant}</span>
              </p>
            </div>
          </div>

          {/* Health Score Badge */}
          <div className="flex items-center gap-4 rounded-xl border border-border/80 bg-base/60 p-4 shrink-0">
            <div className="text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">Health Index</p>
              <p
                className={`font-mono text-2xl font-bold ${
                  motor.healthScore >= 85
                    ? 'text-status-healthy'
                    : motor.healthScore >= 60
                    ? 'text-status-warning'
                    : 'text-status-critical'
                }`}
              >
                {motor.healthScore}%
              </p>
            </div>
            <div className="h-10 w-10">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-surface-lighter"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className={
                    motor.healthScore >= 85
                      ? 'text-status-healthy'
                      : motor.healthScore >= 60
                      ? 'text-status-warning'
                      : 'text-status-critical'
                  }
                  strokeDasharray={`${motor.healthScore}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* LIVE SENSOR OVERVIEW (5 CARDS) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-5">
        {/* Temperature */}
        <div className="rounded-2xl border border-border bg-surface p-4 transition-all hover:border-border-light">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-medium">Temperature</span>
            <FiThermometer size={16} className="text-accent-cyan" />
          </div>
          <p className="mt-2 font-mono text-xl font-bold text-ink-primary sm:text-2xl">{motor.temperature} °C</p>
          <span className="mt-1 inline-block text-[10px] text-ink-muted">Nominal limit: 80°C</span>
        </div>

        {/* Vibration */}
        <div className="rounded-2xl border border-border bg-surface p-4 transition-all hover:border-border-light">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-medium">Vibration</span>
            <FiActivity size={16} className="text-status-warning" />
          </div>
          <p className="mt-2 font-mono text-xl font-bold text-ink-primary sm:text-2xl">{motor.vibration} mm/s</p>
          <span className="mt-1 inline-block text-[10px] text-ink-muted">ISO 10816 Class II</span>
        </div>

        {/* RPM */}
        <div className="rounded-2xl border border-border bg-surface p-4 transition-all hover:border-border-light">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-medium">RPM</span>
            <FiRotateCw size={16} className="text-accent-blue" />
          </div>
          <p className="mt-2 font-mono text-xl font-bold text-ink-primary sm:text-2xl">{motor.rpm}</p>
          <span className="mt-1 inline-block text-[10px] text-ink-muted">Synchronous speed</span>
        </div>

        {/* Voltage */}
        <div className="rounded-2xl border border-border bg-surface p-4 transition-all hover:border-border-light">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-medium">Voltage</span>
            <FiZap size={16} className="text-amber-400" />
          </div>
          <p className="mt-2 font-mono text-xl font-bold text-ink-primary sm:text-2xl">{motor.voltage} V</p>
          <span className="mt-1 inline-block text-[10px] text-ink-muted">3-Phase 415V RMS</span>
        </div>

        {/* Current */}
        <div className="col-span-2 sm:col-span-1 rounded-2xl border border-border bg-surface p-4 transition-all hover:border-border-light">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-medium">Current</span>
            <FiRadio size={16} className="text-indigo-400" />
          </div>
          <p className="mt-2 font-mono text-xl font-bold text-ink-primary sm:text-2xl">{motor.current} A</p>
          <span className="mt-1 inline-block text-[10px] text-ink-muted">Stator amperage</span>
        </div>
      </div>

      {/* LATEST SENSOR SNAPSHOT */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
          <div>
            <h2 className="font-display text-base font-semibold text-ink-primary flex items-center gap-2">
              <FiTrendingUp className="text-accent-cyan" size={18} />
              Latest Telemetry Snapshot
            </h2>
            <p className="text-xs text-ink-secondary">The backend currently stores the latest reading, not historical samples.</p>
          </div>

          {/* Metric Selector Tabs */}
          <div className="flex items-center rounded-xl border border-border bg-base p-1 text-xs">
            {Object.keys(metricConfigs).map((key) => {
              const active = activeMetric === key
              return (
                <button
                  key={key}
                  onClick={() => setActiveMetric(key)}
                  className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                    active
                      ? 'bg-accent-cyan/15 text-accent-cyan font-semibold shadow-sm'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {metricConfigs[key].label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Recharts Area Chart */}
        <div className="mt-6 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={motor.telemetryHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="metricGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={currentMetric.color} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={currentMetric.color} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="time" stroke="#94A3B8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  borderColor: '#334155',
                  borderRadius: '0.75rem',
                  color: '#F8FAFC',
                  fontSize: '12px',
                }}
                formatter={(val) => [`${val} ${currentMetric.unit}`, currentMetric.label]}
              />
              <Area
                type="monotone"
                dataKey={currentMetric.key}
                stroke={currentMetric.color}
                strokeWidth={2.5}
                dot={{ r: 4, fill: currentMetric.color }}
                fillOpacity={1}
                fill="url(#metricGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* STORED HEALTH SUMMARY */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-2.5 border-b border-border pb-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-cyan/10 text-accent-cyan">
            <FiShield size={18} />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-ink-primary">Stored Health Summary</h2>
            <p className="text-xs text-ink-secondary">Values come from the saved motor record; no trained model assessment is attached.</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border/80 bg-base/50 p-4">
            <p className="text-xs text-ink-muted">Recorded Health Score</p>
            <p
              className={`mt-1 font-mono text-2xl font-bold ${
                motor.healthScore >= 85
                  ? 'text-status-healthy'
                  : motor.healthScore >= 60
                  ? 'text-status-warning'
                  : 'text-status-critical'
              }`}
            >
              {motor.healthScore}%
            </p>
          </div>

          <div className="rounded-xl border border-border/80 bg-base/50 p-4">
            <p className="text-xs text-ink-muted">Recorded Status</p>
            <p className="mt-1 font-semibold text-ink-primary">{motor.status}</p>
          </div>

          <div className="rounded-xl border border-border/80 bg-base/50 p-4 sm:col-span-2">
            <p className="text-xs text-ink-muted">Assessment Availability</p>
            <p className="mt-1 font-medium text-ink-primary">No trained ML model is connected to this backend.</p>
          </div>
        </div>

        {/* Recommended Action Card */}
        <div className="mt-4 rounded-xl border border-accent-cyan/20 bg-accent-cyan/5 p-4">
          <div className="flex items-start gap-3">
            <FiTool className="mt-0.5 text-accent-cyan shrink-0" size={18} />
            <div>
              <p className="text-xs font-semibold text-accent-cyan uppercase tracking-wider">Recommendation</p>
              <p className="mt-0.5 text-xs text-ink-primary leading-relaxed">
                No model-generated action is available. Use the recorded telemetry and your site procedures for operational decisions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
