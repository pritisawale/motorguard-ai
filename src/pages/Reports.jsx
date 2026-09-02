import ComingSoon from '../components/ComingSoon.jsx'

export default function Reports() {
  return (
    <div className="animate-fade-up">
      <h1 className="font-display text-2xl font-semibold text-ink-primary sm:text-3xl">Reports</h1>
      <p className="mt-1.5 max-w-2xl text-sm text-ink-secondary">
        Exportable health and performance summaries.
      </p>
      <div className="mt-7">
        <ComingSoon
          title="Reports"
          description="Downloadable fleet and compliance reports are coming in a later part."
        />
      </div>
    </div>
  )
}
