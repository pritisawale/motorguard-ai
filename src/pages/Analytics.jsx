import { useMemo } from 'react'
import {
  FiActivity,
  FiAlertTriangle,
  FiTool,
  FiTrendingUp,
} from 'react-icons/fi'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import ApiNotice from '../components/common/ApiNotice.jsx'
import { useApiCollection } from '../hooks/useApiCollection.js'
import {
  mapAlert,
  mapMaintenanceRecord,
  mapMotor,
  mapPrediction,
} from '../utils/apiMappers.js'

const RISK_COLORS = {
  Low: '#10B981',
  Medium: '#F59E0B',
  High: '#F97316',
  Critical: '#EF4444',
}
const MAINTENANCE_STATUSES = ['Overdue', 'In Progress', 'Scheduled', 'Completed']
const MAINTENANCE_COLORS = ['#EF4444', '#F59E0B', '#22D3EE', '#10B981']
const chartTooltipStyle = {
  backgroundColor: '#0F172A',
  borderColor: '#334155',
  borderRadius: '0.75rem',
  color: '#F8FAFC',
  fontSize: '12px',
}

const dateKey = (date) => (
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
)

function DataCard({ label, value, detail, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-ink-secondary">{label}</span>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${color}`}>
          <Icon size={18} />
        </span>
      </div>
      <p className="mt-3 font-display text-2xl font-bold text-ink-primary sm:text-3xl">{value}</p>
      <p className="mt-1 text-[11px] text-ink-muted">{detail}</p>
    </div>
  )
}

function ChartPanel({ title, description, children }) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <div className="border-b border-border pb-4">
        <h2 className="font-display text-base font-semibold text-ink-primary">{title}</h2>
        <p className="mt-1 text-xs text-ink-secondary">{description}</p>
      </div>
      {children}
    </section>
  )
}

export default function Analytics() {
  const motorsState = useApiCollection('motors')
  const predictionsState = useApiCollection('predictions')
  const alertsState = useApiCollection('alerts')
  const maintenanceState = useApiCollection('maintenance')

  const motors = useMemo(() => motorsState.items.map(mapMotor), [motorsState.items])
  const predictions = useMemo(() => predictionsState.items.map(mapPrediction), [predictionsState.items])
  const alerts = useMemo(() => alertsState.items.map(mapAlert), [alertsState.items])
  const maintenance = useMemo(
    () => maintenanceState.items.map(mapMaintenanceRecord),
    [maintenanceState.items],
  )

  const motorStats = useMemo(() => ({
    averageHealth: motors.length
      ? motors.reduce((sum, motor) => sum + motor.healthScore, 0) / motors.length
      : null,
    criticalCount: motors.filter((motor) => motor.status === 'Critical').length,
  }), [motors])

  const predictionStats = useMemo(() => ({
    failureCount: predictions.filter((prediction) => prediction.predictedStatus === 'Failure').length,
    riskDistribution: Object.entries(RISK_COLORS).map(([name, color]) => ({
      name,
      color,
      value: predictions.filter((prediction) => prediction.riskLevel === name).length,
    })),
    history: (() => {
      const days = Array.from({ length: 14 }, (_, index) => {
        const date = new Date()
        date.setHours(0, 0, 0, 0)
        date.setDate(date.getDate() - (13 - index))
        return date
      })
      const historyByDate = new Map(days.map((date) => [dateKey(date), { count: 0, failures: 0 }]))

      predictions.forEach((prediction) => {
        const evaluatedAt = new Date(prediction.evaluatedAt || prediction.createdAt)
        if (!Number.isFinite(evaluatedAt.getTime())) return
        const day = historyByDate.get(dateKey(evaluatedAt))
        if (!day) return
        day.count += 1
        if (prediction.predictedStatus === 'Failure') day.failures += 1
      })

      return days.map((date) => {
        const values = historyByDate.get(dateKey(date))
        return {
          date: date.toLocaleDateString([], { month: 'short', day: 'numeric' }),
          ...values,
        }
      })
    })(),
  }), [predictions])

  const alertStats = useMemo(() => ({
    activeCount: alerts.filter((alert) => alert.status !== 'Resolved').length,
    severityDistribution: Object.entries(RISK_COLORS).map(([name, color]) => ({
      name,
      color,
      value: alerts.filter((alert) => alert.severity === name).length,
    })),
  }), [alerts])

  const maintenanceStats = useMemo(() => ({
    openCount: maintenance.filter((record) => record.status !== 'Completed').length,
    statusDistribution: MAINTENANCE_STATUSES.map((name, index) => ({
      name,
      color: MAINTENANCE_COLORS[index],
      value: maintenance.filter((record) => record.status === name).length,
    })),
  }), [maintenance])

  const lowestHealthMotors = useMemo(
    () => [...motors]
      .sort((left, right) => left.healthScore - right.healthScore)
      .slice(0, 10)
      .map((motor) => ({
        motorId: motor.Motor_ID,
        health: motor.healthScore,
        color: motor.status === 'Critical' ? '#EF4444' : motor.status === 'Warning' ? '#F59E0B' : '#10B981',
      })),
    [motors],
  )

  const dataSources = [
    ['Motors', motorsState],
    ['Prediction history', predictionsState],
    ['Alerts', alertsState],
    ['Maintenance records', maintenanceState],
  ]

  return (
    <div className="space-y-6 animate-fade-up">
      <header>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">Analytics</h1>
        <p className="mt-1 text-xs text-ink-secondary sm:text-sm">
          Fleet health and operational trends from saved motors, predictions, alerts, and maintenance records.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {dataSources.map(([name, state]) => (
          <ApiNotice key={name} loading={state.loading} error={state.error} onRetry={state.reload} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DataCard
          label="Motors"
          value={motorsState.loading || motorsState.error ? '—' : motors.length}
          detail={motorsState.loading || motorsState.error
            ? 'Fleet statistics unavailable'
            : `${motorStats.criticalCount} critical · ${motorStats.averageHealth === null ? '—' : `${motorStats.averageHealth.toFixed(1)}%`} average health`}
          icon={FiActivity}
          color="bg-accent-cyan/10 text-accent-cyan"
        />
        <DataCard
          label="Predictions"
          value={predictionsState.loading || predictionsState.error ? '—' : predictions.length}
          detail={predictionsState.loading || predictionsState.error
            ? 'Prediction history unavailable'
            : `${predictionStats.failureCount} predicted failures`}
          icon={FiTrendingUp}
          color="bg-accent-blue/10 text-accent-blue"
        />
        <DataCard
          label="Unresolved Alerts"
          value={alertsState.loading || alertsState.error ? '—' : alertStats.activeCount}
          detail={alertsState.loading || alertsState.error
            ? 'Alert statistics unavailable'
            : `${alerts.filter((alert) => alert.severity === 'Critical' && alert.status !== 'Resolved').length} critical`}
          icon={FiAlertTriangle}
          color="bg-status-critical/10 text-status-critical"
        />
        <DataCard
          label="Open Maintenance"
          value={maintenanceState.loading || maintenanceState.error ? '—' : maintenanceStats.openCount}
          detail={maintenanceState.loading || maintenanceState.error
            ? 'Maintenance statistics unavailable'
            : `${maintenance.length} total work orders`}
          icon={FiTool}
          color="bg-status-warning/10 text-status-warning"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <ChartPanel title="Prediction History" description="Stored predictions over the last 14 days">
          <div className="mt-5 h-64">
            {predictions.length === 0 ? (
              <p className="flex h-full items-center justify-center text-xs text-ink-muted">No prediction history is stored yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={predictionStats.history} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="date" stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <YAxis allowDecimals={false} stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Line type="monotone" dataKey="count" name="Predictions" stroke="#22D3EE" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="failures" name="Failures" stroke="#EF4444" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartPanel>

        <ChartPanel title="Prediction Risk Distribution" description="Risk levels across saved prediction history">
          <div className="mt-5 h-64">
            {predictions.length === 0 ? (
              <p className="flex h-full items-center justify-center text-xs text-ink-muted">No prediction risk data is available.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={predictionStats.riskDistribution} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <YAxis allowDecimals={false} stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Bar dataKey="value" name="Predictions" radius={[6, 6, 0, 0]}>
                    {predictionStats.riskDistribution.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartPanel>

        <ChartPanel title="Fleet Health" description="Health scores for up to 10 motors with the lowest health">
          <div className="mt-5 h-64">
            {motors.length === 0 ? (
              <p className="flex h-full items-center justify-center text-xs text-ink-muted">No motor records are available.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={lowestHealthMotors} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="motorId" stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={chartTooltipStyle} formatter={(value) => [`${value}%`, 'Health']} />
                  <Bar dataKey="health" name="Health" radius={[6, 6, 0, 0]}>
                    {lowestHealthMotors.map((motor) => <Cell key={motor.motorId} fill={motor.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartPanel>

        <ChartPanel title="Alerts by Severity" description="Distribution of saved backend alert records">
          <div className="mt-5 grid h-64 grid-cols-1 items-center sm:grid-cols-2">
            {alerts.length === 0 ? (
              <p className="col-span-full text-center text-xs text-ink-muted">No alert records are available.</p>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={alertStats.severityDistribution} dataKey="value" nameKey="name" innerRadius={52} outerRadius={86} paddingAngle={3}>
                      {alertStats.severityDistribution.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={chartTooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {alertStats.severityDistribution.map((entry) => (
                    <div key={entry.name} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-ink-secondary">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                        {entry.name}
                      </span>
                      <span className="font-mono font-semibold text-ink-primary">{entry.value}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </ChartPanel>

        <ChartPanel title="Maintenance Workload" description="Saved work orders grouped by status">
          <div className="mt-5 h-64">
            {maintenance.length === 0 ? (
              <p className="flex h-full items-center justify-center text-xs text-ink-muted">No maintenance records are available.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={maintenanceStats.statusDistribution} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <YAxis allowDecimals={false} stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Bar dataKey="value" name="Work orders" radius={[6, 6, 0, 0]}>
                    {maintenanceStats.statusDistribution.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartPanel>
      </div>
    </div>
  )
}
