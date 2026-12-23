import { useMemo } from 'react'
import { FiActivity, FiCheckCircle, FiAlertTriangle, FiAlertOctagon } from 'react-icons/fi'
import StatCard from '../components/StatCard.jsx'
import ApiNotice from '../components/common/ApiNotice.jsx'
import { useApiCollection } from '../hooks/useApiCollection.js'
import { mapMotor } from '../utils/apiMappers.js'

export default function Dashboard() {
  const { items: motorRecords, loading, error, reload } = useApiCollection('motors')
  const motors = useMemo(() => motorRecords.map(mapMotor), [motorRecords])
  const stats = [
    { label: 'Total Motors', value: loading || error ? '—' : motors.length, icon: FiActivity, tone: 'neutral' },
    { label: 'Healthy Motors', value: loading || error ? '—' : motors.filter((motor) => motor.status === 'Healthy').length, icon: FiCheckCircle, tone: 'healthy' },
    { label: 'Warning', value: loading || error ? '—' : motors.filter((motor) => motor.status === 'Warning').length, icon: FiAlertTriangle, tone: 'warning' },
    { label: 'Critical', value: loading || error ? '—' : motors.filter((motor) => motor.status === 'Critical').length, icon: FiAlertOctagon, tone: 'critical' },
  ]

  return (
    <div className="animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink-primary sm:text-3xl">
          Predictive Maintenance Dashboard
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-ink-secondary">
          Fleet statistics come from stored motor records. ML predictions use explicit AI4I model inputs from the Predictive Maintenance page.
        </p>
      </div>

      <div className="mt-5">
        <ApiNotice loading={loading} error={error} onRetry={reload} />
      </div>

      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>
    </div>
  )
}
