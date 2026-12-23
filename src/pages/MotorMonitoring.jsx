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
  FiEdit2,
  FiTrash2,
} from 'react-icons/fi'
import { api } from '../services/api.js'
import { useApiCollection } from '../hooks/useApiCollection.js'
import ApiNotice from '../components/common/ApiNotice.jsx'
import { mapMotor } from '../utils/apiMappers.js'

const INITIAL_MOTOR_FORM = {
  Motor_ID: '',
  name: '',
  location: '',
  plant: '',
  Temperature: '',
  Vibration: '',
  RPM: '',
  Voltage: '',
  Current: '',
  Health: '',
}

const SENSOR_FIELDS = [
  ['Temperature', 'Temperature (°C)'],
  ['Vibration', 'Vibration (mm/s)'],
  ['RPM', 'RPM'],
  ['Voltage', 'Voltage (V)'],
  ['Current', 'Current (A)'],
  ['Health', 'Health score (0-100)'],
]

export default function MotorMonitoring() {
  const navigate = useNavigate()
  const { items: motorRecords, loading, error, reload } = useApiCollection('motors')
  const allMotors = useMemo(() => motorRecords.map(mapMotor), [motorRecords])
  const summary = useMemo(() => ({
    total: allMotors.length,
    healthy: allMotors.filter((motor) => motor.status === 'Healthy').length,
    warning: allMotors.filter((motor) => motor.status === 'Warning').length,
    critical: allMotors.filter((motor) => motor.status === 'Critical').length,
  }), [allMotors])

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [selectedLocation, setSelectedLocation] = useState('All')
  const [sortBy, setSortBy] = useState('healthAsc') // 'healthAsc', 'healthDesc', 'tempDesc', 'vibeDesc'
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [editingMotor, setEditingMotor] = useState(null)
  const [formState, setFormState] = useState(INITIAL_MOTOR_FORM)
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState(null)

  const openEditMotor = (motor) => {
    setEditingMotor(motor)
    setFormState({
      Motor_ID: motor.Motor_ID,
      name: motor.name,
      location: motor.location === 'Location not recorded' ? '' : motor.location,
      plant: motor.plant === 'Plant not recorded' ? '' : motor.plant,
      Temperature: String(motor.Temperature),
      Vibration: String(motor.Vibration),
      RPM: String(motor.RPM),
      Voltage: String(motor.Voltage),
      Current: String(motor.Current),
      Health: String(motor.Health),
    })
    setActionError(null)
    setAddModalOpen(true)
  }

  const handleSaveMotor = async () => {
    const requiredFields = ['Motor_ID', 'name', ...SENSOR_FIELDS.map(([field]) => field)]
    if (requiredFields.some((field) => String(formState[field]).trim() === '')) {
      setActionError({ message: 'Enter the motor ID, name, and all six required sensor values.' })
      return
    }

    const numericFields = Object.fromEntries(
      SENSOR_FIELDS.map(([field]) => [field, Number(formState[field])]),
    )
    if (Object.values(numericFields).some((value) => !Number.isFinite(value) || value < 0)
      || numericFields.Health > 100) {
      setActionError({ message: 'Sensor values must be finite, non-negative numbers and health must not exceed 100.' })
      return
    }

    setSaving(true)
    setActionError(null)
    try {
      const payload = {
        ...formState,
        ...numericFields,
      }
      if (editingMotor) {
        await api.motors.update(editingMotor.Motor_ID, payload)
      } else {
        await api.motors.create(payload)
      }
      setAddModalOpen(false)
      setEditingMotor(null)
      setFormState(INITIAL_MOTOR_FORM)
      await reload()
    } catch (requestError) {
      setActionError(requestError)
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteMotor = async (motor) => {
    if (!window.confirm(`Delete motor ${motor.Motor_ID}? This cannot be undone.`)) return

    setSaving(true)
    setActionError(null)
    try {
      await api.motors.remove(motor.Motor_ID)
      await reload()
    } catch (requestError) {
      setActionError(requestError)
    } finally {
      setSaving(false)
    }
  }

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
              Stored API telemetry
            </span>
          </div>
          <p className="mt-1 text-xs text-ink-secondary sm:text-sm">
            Monitor the health and operating condition of all industrial motors.
          </p>
        </div>

        <ApiNotice loading={loading} error={error} onRetry={reload} />
        <ApiNotice error={actionError} />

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
            <span className="font-display text-2xl font-bold text-ink-primary sm:text-3xl">{loading || error ? '—' : summary.total}</span>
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
            <span className="font-display text-2xl font-bold text-status-healthy sm:text-3xl">{loading || error ? '—' : summary.healthy}</span>
            <span className="text-[11px] font-medium text-status-healthy">
              {loading || error || !summary.total ? '—' : `${Math.round((summary.healthy / summary.total) * 100)}% of records`}
            </span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface-lighter">
            <div className="h-full bg-status-healthy" style={{ width: `${summary.total ? (summary.healthy / summary.total) * 100 : 0}%` }} />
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
            <span className="font-display text-2xl font-bold text-status-warning sm:text-3xl">{loading || error ? '—' : summary.warning}</span>
            <span className="text-[11px] font-medium text-status-warning">Inspection due</span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface-lighter">
            <div className="h-full bg-status-warning" style={{ width: `${summary.total ? (summary.warning / summary.total) * 100 : 0}%` }} />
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
            <span className="font-display text-2xl font-bold text-status-critical sm:text-3xl">{loading || error ? '—' : summary.critical}</span>
            <span className="text-[11px] font-medium text-status-critical animate-pulse">Action required</span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface-lighter">
            <div className="h-full bg-status-critical" style={{ width: `${summary.total ? (summary.critical / summary.total) * 100 : 0}%` }} />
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
              {loading ? (
                <tr><td colSpan={10} className="py-12 text-center text-ink-muted">Loading motors...</td></tr>
              ) : error ? (
                <tr><td colSpan={10} className="py-12 text-center text-status-critical">Motor records are unavailable.</td></tr>
              ) : filteredMotors.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-ink-muted">
                    {allMotors.length ? 'No motors match the selected search or filters.' : 'No motors are registered yet.'}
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
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <button
                            onClick={() => navigate(`/motors/${motor.id}`)}
                            className="inline-flex items-center gap-1 rounded-lg border border-border bg-base px-2.5 py-1.5 text-xs font-medium text-ink-primary transition-all hover:border-accent-cyan/50 hover:bg-accent-cyan/10 hover:text-accent-cyan"
                          >
                            <span>Details</span>
                            <FiArrowUpRight size={14} />
                          </button>
                          <button
                            onClick={() => openEditMotor(motor)}
                            className="inline-flex items-center gap-1 rounded-lg border border-border bg-base px-2.5 py-1.5 text-xs font-medium text-ink-primary hover:border-accent-cyan/50 hover:text-accent-cyan"
                            aria-label={`Edit ${motor.id}`}
                          >
                            <FiEdit2 size={13} /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteMotor(motor)}
                            disabled={saving}
                            className="inline-flex items-center gap-1 rounded-lg border border-status-critical/30 bg-base px-2.5 py-1.5 text-xs font-medium text-status-critical hover:bg-status-critical/10 disabled:opacity-50"
                            aria-label={`Delete ${motor.id}`}
                          >
                            <FiTrash2 size={13} /> Delete
                          </button>
                        </div>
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
          <span>{loading || error ? 'Motor record count unavailable' : `Showing ${filteredMotors.length} of ${allMotors.length} motors`}</span>
          <span className="hidden sm:inline">Latest stored telemetry; no live stream is connected</span>
        </div>
      </div>

      {/* CREATE OR EDIT MOTOR MODAL */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-glow animate-fade-up">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-display text-base font-semibold text-ink-primary">{editingMotor ? 'Edit Industrial Motor' : 'Add Industrial Motor'}</h3>
              <button onClick={() => { setAddModalOpen(false); setEditingMotor(null); setActionError(null) }} className="text-ink-muted hover:text-ink-primary">
                <FiX size={18} />
              </button>
            </div>
            <div className="py-5 space-y-3">
              <p className="text-xs text-ink-secondary leading-relaxed">
                Enter the stored motor identity and latest sensor readings.
              </p>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">Motor ID</label>
                <input value={formState.Motor_ID} disabled={Boolean(editingMotor)} onChange={(event) => setFormState({ ...formState, Motor_ID: event.target.value })} placeholder="e.g. MTR-013" className="w-full rounded-lg border border-border bg-base p-2 text-xs text-ink-primary disabled:opacity-60" />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">Motor Name</label>
                <input value={formState.name} onChange={(event) => setFormState({ ...formState, name: event.target.value })} placeholder="e.g. Compressor Drive B" className="w-full rounded-lg border border-border bg-base p-2 text-xs text-ink-primary" />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">Location / Zone</label>
                <input value={formState.location} onChange={(event) => setFormState({ ...formState, location: event.target.value })} placeholder="e.g. Line 4 Stamping" className="w-full rounded-lg border border-border bg-base p-2 text-xs text-ink-primary" />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">Plant</label>
                <input value={formState.plant} onChange={(event) => setFormState({ ...formState, plant: event.target.value })} placeholder="e.g. Plant A" className="w-full rounded-lg border border-border bg-base p-2 text-xs text-ink-primary" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {SENSOR_FIELDS.map(([field, label]) => (
                  <div key={field}>
                    <label className="block text-xs font-medium text-ink-secondary mb-1">{label}</label>
                    <input type="number" min="0" max={field === 'Health' ? 100 : undefined} step="any" value={formState[field]} onChange={(event) => setFormState({ ...formState, [field]: event.target.value })} className="w-full rounded-lg border border-border bg-base p-2 text-xs text-ink-primary" />
                  </div>
                ))}
              </div>
              <ApiNotice error={actionError} />
            </div>
            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <button
                onClick={() => { setAddModalOpen(false); setEditingMotor(null); setActionError(null) }}
                className="rounded-lg border border-border px-3.5 py-2 text-xs font-medium text-ink-secondary hover:bg-surface-light"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveMotor}
                disabled={saving}
                className="rounded-lg bg-accent-cyan px-4 py-2 text-xs font-semibold text-base-900 shadow-glow"
              >
                {saving ? 'Saving...' : editingMotor ? 'Update Motor' : 'Save Motor'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
