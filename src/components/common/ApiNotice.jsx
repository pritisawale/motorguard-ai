import { FiAlertCircle, FiLoader, FiRotateCw } from 'react-icons/fi'

export default function ApiNotice({ loading, error, onRetry }) {
  if (loading) {
    return (
      <div role="status" className="flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-xs text-ink-secondary">
        <FiLoader className="animate-spin text-accent-cyan" size={15} />
        Loading records from MotorGuard API...
      </div>
    )
  }

  if (!error) return null

  const message = error.code === 'DATABASE_UNAVAILABLE'
    ? 'MongoDB is unavailable. Saved records are not shown until the database connection is restored.'
    : error.code === 'API_UNAVAILABLE'
      ? 'The MotorGuard backend cannot be reached. Check that it is running on the configured API URL.'
      : error.message || 'The request failed. Please retry.'

  return (
    <div role="alert" className="flex flex-col gap-3 rounded-xl border border-status-critical/30 bg-status-critical/5 px-4 py-3 text-xs text-ink-primary sm:flex-row sm:items-center sm:justify-between">
      <span className="flex items-start gap-2">
        <FiAlertCircle className="mt-0.5 shrink-0 text-status-critical" size={15} />
        {message}
      </span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 font-medium text-ink-secondary hover:border-accent-cyan/40 hover:text-accent-cyan"
        >
          <FiRotateCw size={13} /> Retry
        </button>
      )}
    </div>
  )
}