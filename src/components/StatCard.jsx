const TONE_STYLES = {
  neutral: {
    icon: 'bg-accent-cyan/10 text-accent-cyan ring-accent-cyan/20',
    bar: 'bg-accent-cyan',
  },
  healthy: {
    icon: 'bg-status-healthy/10 text-status-healthy ring-status-healthy/20',
    bar: 'bg-status-healthy',
  },
  warning: {
    icon: 'bg-status-warning/10 text-status-warning ring-status-warning/20',
    bar: 'bg-status-warning',
  },
  critical: {
    icon: 'bg-status-critical/10 text-status-critical ring-status-critical/20',
    bar: 'bg-status-critical',
  },
}

export default function StatCard({ label, value, icon: Icon, tone = 'neutral', suffix }) {
  const styles = TONE_STYLES[tone] || TONE_STYLES.neutral

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-card transition-colors hover:border-border-light">
      <div className={`absolute inset-x-0 top-0 h-0.5 ${styles.bar} opacity-70`} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">{label}</p>
          <p className="mt-3 font-mono text-3xl font-semibold text-ink-primary">
            {value}
            {suffix && <span className="ml-1 text-base font-normal text-ink-secondary">{suffix}</span>}
          </p>
        </div>
        {Icon && (
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${styles.icon}`}>
            <Icon size={18} />
          </div>
        )}
      </div>
    </div>
  )
}
