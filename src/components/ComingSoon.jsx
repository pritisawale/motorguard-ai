import { FiTool } from 'react-icons/fi'

export default function ComingSoon({ title, description }) {
  return (
    <div className="flex h-full min-h-[60vh] flex-col items-center justify-center rounded-2xl border border-border bg-surface/60 px-6 py-20 text-center animate-fade-up">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl border border-accent-cyan/25 bg-accent-cyan/10 text-accent-cyan">
        <FiTool size={24} />
      </div>
      <h2 className="font-display text-xl font-semibold text-ink-primary">{title}</h2>
      <p className="mt-2 max-w-sm text-sm text-ink-secondary">
        {description || 'This module is being calibrated and will be available in a future release.'}
      </p>
      <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-surface-light px-3 py-1 text-xs font-medium uppercase tracking-wider text-ink-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-accent-cyan animate-pulse-dot" />
        Coming Soon
      </span>
    </div>
  )
}
