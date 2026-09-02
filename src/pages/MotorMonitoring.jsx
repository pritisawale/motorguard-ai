import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FiCpu,
  FiCheckCircle,
  FiAlertTriangle,
  FiAlertCircle,
  FiSearch,
  FiFilter,
  FiPlus,
  FiArrowUpRight,
  FiThermometer,
  FiActivity,
  FiRotateCw,
  FiChevronDown,
  FiX,
} from 'react-icons/fi'
import { getMotors, getMotorSummary } from '../data/motors.js'

export default function MotorMonitoring() {
  const navigate = useNavigate()
  const summary = getMotorSummary()
  const allMotors = useMemo(() => getMotors(), [])

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [selectedLocation, setSelectedLocation] = useState('All')
  const [sortBy, setSortBy] = useState('healthAsc') // 'healthAsc', 'healthDesc', 'tempDesc', 'vibeDesc'
  const [addModalOpen, setAddModalOpen] = useState(false)

  // Extract unique locations for filter
  const locations = useMemo(() => {
    const locs = new Set(allMotors.map((m) => m.location))
    return ['All', ...Array.from(locs)]
  }, [allMotors])

  // Filtered and sorted motor fleet
  const filteredMotors = useMemo(() => {
    return allMotors
      .filter((motor) => {
        // Search query check
        const matchesSearch =
          motor.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          motor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          motor.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
          motor.plant.toLowerCase().includes(searchQuery.toLowerCase())

        // Status check
        const matchesStatus = selectedStatus === 'All' || motor.status === selectedStatus

        // Location check
        const matchesLocation = selectedLocation === 'All' || motor.location === selectedLocation

        return matchesSearch && matchesStatus && matchesLocation
      })
      .sort((a, b) => {
        if (sortBy === 'healthAsc') return a.healthScore - b.healthScore
        if (sortBy === 'healthDesc') return b.healthScore - a.healthScore
        if (sortBy === 'tempDesc') return b.temperature - a.temperature
        if (sortBy === 'vibeDesc') return b.vibration - a.vibration
        return 0
      })
  }, [allMotors, searchQuery, selectedStatus, selectedLocation, sortBy])

  return (
    <div className="space-y-6 animate-fade-up">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">Motor Fleet</h1>
            <span className="rounded-full bg-accent-cyan/10 px-2.5 py-0.5 text-xs font-semibold text-accent-cyan border border-accent-cyan/20">
              Live Monitoring
            </span>
          </div>
          <p className="mt-1 text-xs text-ink-secondary sm:text-sm">
            Monitor the health and operating condition of all industrial motors.
          </p>
        </div>

        {/* Primary Action Button */}
        <button
          onClick={() => setAddModalOpen(true)}
          className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-blue px-4 py-2.5 text-xs font-semibold text-base-900 shadow-glow transition-all active:scale-[0.99] sm:text-sm shrink-0"
        >
          <FiPlus size={18} className="transition-transform group-hover:rotate-90" />
          <span>+ Add Motor</span>
        </button>
      </div>

      {/* SUMMARY CARDS GRID */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
        {/* Total Motors */}
        <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Total Motors</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-light text-accent-cyan">
              <FiCpu size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink-primary sm:text-3xl">{summary.total}</span>
            <span className="text-[11px] font-medium text-ink-muted">Monitored units</span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface-lighter">
            <div className="h-full w-full bg-accent-cyan" />
          </div>
        </div>

        {/* Healthy Motors */}
        <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Healthy</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-status-healthy/10 text-status-healthy">
              <FiCheckCircle size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-status-healthy sm:text-3xl">{summary.healthy}</span>
            <span className="text-[11px] font-medium text-status-healthy">
              {Math.round((summary.healthy / summary.total) * 100)}% Optimal
            </span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface-lighter">
            <div className="h-full w-[81.25%] bg-status-healthy" />
          </div>
        </div>

        {/* Warning Motors */}
        <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Warning</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-status-warning/10 text-status-warning">
              <FiAlertTriangle size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-status-warning sm:text-3xl">{summary.warning}</span>
            <span className="text-[11px] font-medium text-status-warning">Inspection due</span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface-lighter">
            <div className="h-full w-[14%] bg-status-warning" />
          </div>
        </div>

        {/* Critical Motors */}
        <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Critical</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-status-critical/10 text-status-critical">
              <FiAlertCircle size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-status-critical sm:text-3xl">{summary.critical}</span>
            <span className="text-[11px] font-medium text-status-critical animate-pulse">Action required</span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface-lighter">
            <div className="h-full w-[4.7%] bg-status-critical" />
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTERS TOOLBAR */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" size={16} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Motor ID or location..."
              className="w-full rounded-xl border border-border bg-base py-2.5 pl-10 pr-4 text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20 sm:text-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary"
              >
                <FiX size={14} />
              </button>
            )}
          </div>

          {/* Filter Options */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Status Filter Buttons */}
            <div className="flex items-center rounded-xl border border-border bg-base p-1 text-xs">
              {['All', 'Healthy', 'Warning', 'Critical'].map((status) => {
                const active = selectedStatus === status
                return (
                  <button
                    key={status}
                    onClick={() => setSelectedStatus(status)}
                    className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                      active
                        ? status === 'Healthy'
                          ? 'bg-status-healthy/15 text-status-healthy font-semibold'
                          : status === 'Warning'
                          ? 'bg-status-warning/15 text-status-warning font-semibold'
                          : status === 'Critical'
                          ? 'bg-status-critical/15 text-status-critical font-semibold'
                          : 'bg-accent-cyan/15 text-accent-cyan font-semibold'
                        : 'text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    {status}
                  </button>
                )
              })}
            </div>

            {/* Location Select Dropdown */}
            <div className="relative">
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="appearance-none rounded-xl border border-border bg-base py-2 pl-3 pr-8 text-xs font-medium text-ink-primary focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20"
              >
                <option value="All">All Locations</option>
                {locations
                  .filter((l) => l !== 'All')
                  .map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
              </select>
              <FiChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted" size={14} />
            </div>

            {/* Sort Selector */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none rounded-xl border border-border bg-base py-2 pl-3 pr-8 text-xs font-medium text-ink-primary focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20"
              >
                <option value="healthAsc">Health: Lowest First</option>
                <option value="healthDesc">Health: Highest First</option>
                <option value="tempDesc">Temperature: High to Low</option>
                <option value="vibeDesc">Vibration: High to Low</option>
              </select>
              <FiChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted" size={14} />
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {(selectedStatus !== 'All' || selectedLocation !== 'All' || searchQuery) && (
          <div className="flex items-center gap-2 pt-2 border-t border-border/50 text-xs">
            <span className="text-ink-muted">Active Filters:</span>
            {selectedStatus !== 'All' && (
              <span className="inline-flex items-center gap-1 rounded-md bg-accent-cyan/10 px-2 py-0.5 font-medium text-accent-cyan">
                Status: {selectedStatus}
                <button onClick={() => setSelectedStatus('All')} className="hover:text-white">
                  <FiX size={12} />
                </button>
              </span>
            )}
            {selectedLocation !== 'All' && (
              <span className="inline-flex items-center gap-1 rounded-md bg-accent-cyan/10 px-2 py-0.5 font-medium text-accent-cyan">
                Location: {selectedLocation}
                <button onClick={() => setSelectedLocation('All')} className="hover:text-white">
                  <FiX size={12} />
                </button>
              </span>
            )}
            {searchQuery && (
              <span className="inline-flex items-center gap-1 rounded-md bg-accent-cyan/10 px-2 py-0.5 font-medium text-accent-cyan">
                Search: "{searchQuery}"
                <button onClick={() => setSearchQuery('')} className="hover:text-white">
                  <FiX size={12} />
                </button>
              </span>
            )}
            <button
              onClick={() => {
                setSelectedStatus('All')
                setSelectedLocation('All')
                setSearchQuery('')
              }}
              className="ml-auto text-ink-muted hover:text-accent-cyan underline text-[11px]"
            >
              Reset all
            </button>
          </div>
        )}
      </div>

      {/* MOTOR FLEET TABLE */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-border bg-base/60 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="py-3.5 pl-4 pr-3 sm:pl-6">Motor ID</th>
                <th className="px-3 py-3.5">Motor Name</th>
                <th className="px-3 py-3.5">Plant / Location</th>
                <th className="px-3 py-3.5">Temperature</th>
                <th className="px-3 py-3.5">Vibration</th>
                <th className="px-3 py-3.5">RPM</th>
                <th className="px-3 py-3.5">Health Score</th>
                <th className="px-3 py-3.5">Status</th>
                <th className="px-3 py-3.5">Last Updated</th>
                <th className="py-3.5 pl-3 pr-4 text-right sm:pr-6">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 font-medium text-ink-primary">
              {filteredMotors.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-ink-muted">
                    No motors found matching your search or filter criteria.
                  </td>
                </tr>
              ) : (
                filteredMotors.map((motor) => {
                  const statusBg =
                    motor.status === 'Healthy'
                      ? 'bg-status-healthy/10 text-status-healthy border-status-healthy/20'
                      : motor.status === 'Warning'
                      ? 'bg-status-warning/10 text-status-warning border-status-warning/20'
                      : 'bg-status-critical/10 text-status-critical border-status-critical/20'

                  const healthColor =
                    motor.healthScore >= 85
                      ? 'text-status-healthy'
                      : motor.healthScore >= 60
                      ? 'text-status-warning'
                      : 'text-status-critical'

                  const barBg =
                    motor.healthScore >= 85
                      ? 'bg-status-healthy'
                      : motor.healthScore >= 60
                      ? 'bg-status-warning'
                      : 'bg-status-critical'

                  return (
                    <tr
                      key={motor.id}
                      className="group transition-colors hover:bg-surface-light/50"
                    >
                      {/* Motor ID */}
                      <td className="py-4 pl-4 pr-3 font-mono font-bold text-accent-cyan sm:pl-6">
                        {motor.id}
                      </td>

                      {/* Motor Name */}
                      <td className="px-3 py-4 font-semibold text-ink-primary">
                        {motor.name}
                      </td>

                      {/* Plant / Location */}
                      <td className="px-3 py-4">
                        <p className="text-ink-primary">{motor.location}</p>
                        <p className="text-[10px] text-ink-muted">{motor.plant}</p>
                      </td>

                      {/* Temperature */}
                      <td className="px-3 py-4 font-mono">
                        <span className={motor.temperature > 80 ? 'text-status-critical font-bold' : ''}>
                          {motor.temperature} °C
                        </span>
                      </td>

                      {/* Vibration */}
                      <td className="px-3 py-4 font-mono">
                        <span className={motor.vibration > 4.5 ? 'text-status-warning font-bold' : ''}>
                          {motor.vibration} mm/s
                        </span>
                      </td>

                      {/* RPM */}
                      <td className="px-3 py-4 font-mono text-ink-secondary">
                        {motor.rpm}
                      </td>

                      {/* Health Score */}
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-2.5">
                          <span className={`font-mono font-bold ${healthColor}`}>{motor.healthScore}%</span>
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-lighter">
                            <div
                              className={`h-full rounded-full ${barBg}`}
                              style={{ width: `${motor.healthScore}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-3 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${statusBg}`}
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
                      </td>

                      {/* Last Updated */}
                      <td className="px-3 py-4 text-xs text-ink-muted">
                        {motor.lastUpdated}
                      </td>

                      {/* Action */}
                      <td className="py-4 pl-3 pr-4 text-right sm:pr-6">
                        <button
                          onClick={() => navigate(`/motors/${motor.id}`)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-base px-3 py-1.5 text-xs font-medium text-ink-primary transition-all hover:border-accent-cyan/50 hover:bg-accent-cyan/10 hover:text-accent-cyan"
                        >
                          <span>View Details</span>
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

        {/* Footer info bar */}
        <div className="flex items-center justify-between border-t border-border bg-base/40 px-4 py-3 text-xs text-ink-muted sm:px-6">
          <span>Showing {filteredMotors.length} of {allMotors.length} motors</span>
          <span className="hidden sm:inline">Telemetry frequency: 1000ms • Auto-synced</span>
        </div>
      </div>

      {/* UI-ONLY ADD MOTOR MODAL */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-glow animate-fade-up">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-display text-base font-semibold text-ink-primary">Add Industrial Motor</h3>
              <button onClick={() => setAddModalOpen(false)} className="text-ink-muted hover:text-ink-primary">
                <FiX size={18} />
              </button>
            </div>
            <div className="py-5 space-y-3">
              <p className="text-xs text-ink-secondary leading-relaxed">
                Enter motor specs to connect standard IIoT vibration and temperature sensor gateways.
              </p>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">Motor Name</label>
                <input
                  type="text"
                  placeholder="e.g. Compressor Drive B"
                  className="w-full rounded-lg border border-border bg-base p-2 text-xs text-ink-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">Location / Zone</label>
                <input
                  type="text"
                  placeholder="e.g. Line 4 Stamping"
                  className="w-full rounded-lg border border-border bg-base p-2 text-xs text-ink-primary"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <button
                onClick={() => setAddModalOpen(false)}
                className="rounded-lg border border-border px-3.5 py-2 text-xs font-medium text-ink-secondary hover:bg-surface-light"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  alert('Motor provisioning feature enabled in Fleet Admin mode.')
                  setAddModalOpen(false)
                }}
                className="rounded-lg bg-accent-cyan px-4 py-2 text-xs font-semibold text-base-900 shadow-glow"
              >
                Provision Motor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
