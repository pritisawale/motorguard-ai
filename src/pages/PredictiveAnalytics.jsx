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
import { getPredictions, getPredictionSummary } from '../data/predictions.js'

export default function PredictiveAnalytics() {
  const navigate = useNavigate()
  const summary = getPredictionSummary()
  const allPredictions = useMemo(() => getPredictions(), [])

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedRisk, setSelectedRisk] = useState('All')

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
              AI Failure Predictions
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-cyan/30 bg-accent-cyan/10 px-3 py-1 text-xs font-semibold text-accent-cyan">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-cyan animate-pulse-dot" />
              AI Prediction Engine — Monitoring
            </span>
          </div>
          <p className="mt-1 text-xs text-ink-secondary sm:text-sm">
            Analyze motor health, failure probability, and remaining useful life using predictive analytics.
          </p>
        </div>
      </div>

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
              {summary.analyzedCount}
            </span>
            <span className="text-[11px] font-medium text-ink-muted">Active units</span>
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">Active telemetry channels</p>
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
              {summary.highRiskCount}
            </span>
            <span className="text-[11px] font-medium text-status-critical animate-pulse">Action required</span>
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">Requires immediate inspection</p>
        </div>

        {/* Average Health Score */}
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Avg Health Score</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-status-healthy/10 text-status-healthy">
              <FiActivity size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-status-healthy sm:text-3xl">
              {summary.avgHealthScore}%
            </span>
            <span className="text-[11px] font-medium text-status-healthy">Fleet baseline</span>
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">Fleet-wide average health index</p>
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
              {summary.predictionsGenerated}
            </span>
            <span className="text-[11px] font-medium text-accent-cyan">Auto-evaluated</span>
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">Continuous RUL model evaluation</p>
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
            <p className="text-xs text-ink-secondary">Breakdown of motor risk levels across 128 monitored units</p>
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
            <p className="text-xs text-ink-secondary">Evaluated health scores, failure probability, and remaining useful life</p>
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
                <th className="px-3 py-3.5">Health Score</th>
                <th className="px-3 py-3.5">Failure Prob.</th>
                <th className="px-3 py-3.5">RUL</th>
                <th className="px-3 py-3.5">Risk Level</th>
                <th className="px-3 py-3.5">Primary Risk Factor</th>
                <th className="py-3.5 pl-3 pr-4 text-right sm:pr-6">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 font-medium text-ink-primary">
              {filteredPredictions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-ink-muted">
                    No predictions found matching search or filter criteria.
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

                  const healthColor =
                    pred.healthScore >= 85
                      ? 'text-status-healthy'
                      : pred.healthScore >= 60
                      ? 'text-status-warning'
                      : 'text-status-critical'

                  return (
                    <tr key={pred.motorId} className="group transition-colors hover:bg-surface-light/50">
                      {/* Motor ID */}
                      <td className="py-4 pl-4 pr-3 font-mono font-bold text-accent-cyan sm:pl-6">
                        {pred.motorId}
                      </td>

                      {/* Motor Name */}
                      <td className="px-3 py-4 font-semibold text-ink-primary">
                        <p>{pred.motorName}</p>
                        <p className="text-[10px] text-ink-muted">{pred.location}</p>
                      </td>

                      {/* Health Score */}
                      <td className="px-3 py-4 font-mono font-bold">
                        <span className={healthColor}>{pred.healthScore}%</span>
                      </td>

                      {/* Failure Probability */}
                      <td className="px-3 py-4 font-mono">
                        <span className={pred.failureProbability > 50 ? 'text-status-critical font-bold' : ''}>
                          {pred.failureProbability}%
                        </span>
                      </td>

                      {/* RUL */}
                      <td className="px-3 py-4 font-mono text-ink-primary">
                        <span className={pred.rulDays <= 14 ? 'text-status-critical font-bold' : ''}>
                          {pred.rul}
                        </span>
                      </td>

                      {/* Risk Level */}
                      <td className="px-3 py-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${riskBadge}`}>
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
                          {pred.riskLevel}
                        </span>
                      </td>

                      {/* Primary Risk Factor */}
                      <td className="px-3 py-4 text-xs text-ink-secondary max-w-xs truncate">
                        {pred.primaryRiskFactor}
                      </td>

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
