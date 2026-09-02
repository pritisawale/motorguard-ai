import { FiActivity, FiCheckCircle, FiAlertTriangle, FiAlertOctagon } from 'react-icons/fi'
import StatCard from '../components/StatCard.jsx'

const STATS = [
  { label: 'Total Motors', value: '128', icon: FiActivity, tone: 'neutral' },
  { label: 'Healthy Motors', value: '104', icon: FiCheckCircle, tone: 'healthy' },
  { label: 'Warning', value: '18', icon: FiAlertTriangle, tone: 'warning' },
  { label: 'Critical', value: '6', icon: FiAlertOctagon, tone: 'critical' },
]

export default function Dashboard() {
  return (
    <div className="animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink-primary sm:text-3xl">
          Predictive Maintenance Dashboard
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-ink-secondary">
          Monitor industrial motor health and predict potential failures using AI.
        </p>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>
    </div>
  )
}
