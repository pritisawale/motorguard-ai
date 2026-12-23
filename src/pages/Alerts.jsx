import { useState, useMemo, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  FiBell,
  FiAlertCircle,
  FiAlertTriangle,
  FiCheckCircle,
  FiSearch,
  FiChevronDown,
  FiX,
  FiRotateCcw,
  FiEye,
  FiCheck,
  FiTool,
  FiClock,
  FiCpu,
  FiArrowUpRight,
} from 'react-icons/fi'
import { api } from '../services/api.js'
import { useApiCollection } from '../hooks/useApiCollection.js'
import ApiNotice from '../components/common/ApiNotice.jsx'
import { mapAlert } from '../utils/apiMappers.js'

export default function Alerts() {
  const navigate = useNavigate()
  const location = useLocation()
  const { items: alertRecords, loading, error, reload } = useApiCollection('alerts')
  const alerts = useMemo(() => alertRecords.map(mapAlert), [alertRecords])
  const [savingAlertId, setSavingAlertId] = useState(null)
  const [actionError, setActionError] = useState(null)

  // Selected Alert for View Modal
  const [selectedAlert, setSelectedAlert] = useState(null)

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSeverity, setSelectedSeverity] = useState('All')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [selectedType, setSelectedType] = useState('All')

  // Auto-highlight alert if navigated from Notification Menu
  useEffect(() => {
    if (location.state?.highlightAlertId) {
      const target = alerts.find((a) => a.alertId === location.state.highlightAlertId)
      if (target) {
        setSelectedAlert(target)
      }
    }
  }, [location.state, alerts])

  const updateAlertStatus = async (alert, status) => {
    setSavingAlertId(alert.id)
    setActionError(null)
    try {
      const response = await api.alerts.update(alert.id, { status })
      if (selectedAlert?.id === alert.id) setSelectedAlert(mapAlert(response.data))
      await reload()
    } catch (requestError) {
      setActionError(requestError)
    } finally {
      setSavingAlertId(null)
    }
  }

  // Action 1: Acknowledge Alert (Active -> Acknowledged)
  const handleAcknowledge = (alert) => updateAlertStatus(alert, 'Acknowledged')

  // Action 2: Resolve Alert (Active / Acknowledged -> Resolved)
  const handleResolve = (alert) => updateAlertStatus(alert, 'Resolved')

  // Action 3: Create Maintenance Work Order
  const handleCreateMaintenance = (alert) => {
    navigate('/maintenance', {
      state: {
        createWorkOrder: true,
        motorId: alert.motorId,
        motorName: alert.motorName,
        type: alert.severity === 'Critical' ? 'Emergency' : 'Predictive',
        priority: alert.severity === 'Critical' ? 'Critical' : 'High',
        notes: `Generated from Alert ${alert.alertId}: ${alert.type} - ${alert.description} (Detected: ${alert.value}, Threshold: ${alert.threshold})`,
      },
    })
  }

  // Dynamically compute summary counts based on active alerts state
  const summary = useMemo(() => {
    const total = alertRecords.length
    const critical = alerts.filter(
      (a) => a.severity === 'Critical' && a.status !== 'Resolved'
    ).length
    const warning = alerts.filter(
      (a) => (a.severity === 'High' || a.severity === 'Medium') && a.status !== 'Resolved'
    ).length
    const resolved = alerts.filter((a) => a.status === 'Resolved').length

    return { total, critical, warning, resolved }
  }, [alerts, alertRecords.length])

  // Extract unique alert types dynamically
  const alertTypes = useMemo(() => {
    const types = new Set(alerts.map((a) => a.type))
    return ['All', ...Array.from(types)]
  }, [alerts])

  // Filtered alerts list
  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      const matchesSearch =
        alert.alertId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alert.motorId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alert.motorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alert.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alert.description.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesSeverity = selectedSeverity === 'All' || alert.severity === selectedSeverity
      const matchesStatus = selectedStatus === 'All' || alert.status === selectedStatus
      const matchesType = selectedType === 'All' || alert.type === selectedType

      return matchesSearch && matchesSeverity && matchesStatus && matchesType
    })
  }, [alerts, searchQuery, selectedSeverity, selectedStatus, selectedType])

  const isFiltered =
    selectedSeverity !== 'All' || selectedStatus !== 'All' || selectedType !== 'All' || searchQuery !== ''

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedSeverity('All')
    setSelectedStatus('All')
    setSelectedType('All')
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* PAGE HEADER */}
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
            Alert Center
          </h1>
          <span className="rounded-full bg-accent-cyan/10 px-2.5 py-0.5 text-xs font-semibold text-accent-cyan border border-accent-cyan/20">
            Backend Records
          </span>
        </div>
        <p className="mt-1 text-xs text-ink-secondary sm:text-sm">
          Monitor critical motor events and abnormal conditions.
        </p>
      </div>

      <ApiNotice loading={loading} error={error} onRetry={reload} />
      <ApiNotice error={actionError} />

      {/* SUMMARY CARDS GRID */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
        {/* Total Alerts */}
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Total Alerts</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-light text-accent-cyan">
              <FiBell size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink-primary sm:text-3xl">
              {summary.total}
            </span>
            <span className="text-[11px] font-medium text-ink-muted">All events</span>
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">Active & historical events</p>
        </div>

        {/* Critical */}
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Critical</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-status-critical/10 text-status-critical">
              <FiAlertCircle size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-status-critical sm:text-3xl">
              {summary.critical}
            </span>
            <span className="text-[11px] font-medium text-status-critical animate-pulse">Action required</span>
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">Immediate action required</p>
        </div>

        {/* Warning */}
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Warning</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-status-warning/10 text-status-warning">
              <FiAlertTriangle size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-status-warning sm:text-3xl">
              {summary.warning}
            </span>
            <span className="text-[11px] font-medium text-status-warning">Attention needed</span>
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">Threshold warnings</p>
        </div>

        {/* Resolved */}
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Resolved</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-status-healthy/10 text-status-healthy">
              <FiCheckCircle size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-status-healthy sm:text-3xl">
              {summary.resolved}
            </span>
            <span className="text-[11px] font-medium text-status-healthy">Cleared</span>
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">Cleared by team</p>
        </div>
      </div>

      {/* SEARCH AND FILTERS TOOLBAR */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-md">
            <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" size={16} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Alert ID, Motor, or Type..."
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

          {/* Filter Dropdowns & Reset Button */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Severity Filter */}
            <div className="relative">
              <select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value)}
                className="appearance-none rounded-xl border border-border bg-base py-2 pl-3 pr-8 text-xs font-medium text-ink-primary focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20"
              >
                <option value="All">All Severities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <FiChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted" size={14} />
            </div>

            {/* Status Filter */}
            <div className="relative">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="appearance-none rounded-xl border border-border bg-base py-2 pl-3 pr-8 text-xs font-medium text-ink-primary focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Acknowledged">Acknowledged</option>
                <option value="Resolved">Resolved</option>
              </select>
              <FiChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted" size={14} />
            </div>

            {/* Alert Type Filter */}
            <div className="relative">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="appearance-none rounded-xl border border-border bg-base py-2 pl-3 pr-8 text-xs font-medium text-ink-primary focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20"
              >
                {alertTypes.map((type) => (
                  <option key={type} value={type}>
                    {type === 'All' ? 'All Alert Types' : type}
                  </option>
                ))}
              </select>
              <FiChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted" size={14} />
            </div>

            {/* Reset Filters Button */}
            {isFiltered && (
              <button
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-base px-3 py-2 text-xs font-medium text-ink-secondary hover:border-accent-cyan/50 hover:text-accent-cyan transition-all"
              >
                <FiRotateCcw size={13} />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Active Filter Chips Bar */}
        {isFiltered && (
          <div className="flex items-center gap-2 pt-2 border-t border-border/50 text-xs">
            <span className="text-ink-muted">Active Filters:</span>
            {selectedSeverity !== 'All' && (
              <span className="inline-flex items-center gap-1 rounded-md bg-accent-cyan/10 px-2 py-0.5 font-medium text-accent-cyan">
                Severity: {selectedSeverity}
                <button onClick={() => setSelectedSeverity('All')} className="hover:text-white">
                  <FiX size={12} />
                </button>
              </span>
            )}
            {selectedStatus !== 'All' && (
              <span className="inline-flex items-center gap-1 rounded-md bg-accent-cyan/10 px-2 py-0.5 font-medium text-accent-cyan">
                Status: {selectedStatus}
                <button onClick={() => setSelectedStatus('All')} className="hover:text-white">
                  <FiX size={12} />
                </button>
              </span>
            )}
            {selectedType !== 'All' && (
              <span className="inline-flex items-center gap-1 rounded-md bg-accent-cyan/10 px-2 py-0.5 font-medium text-accent-cyan">
                Type: {selectedType}
                <button onClick={() => setSelectedType('All')} className="hover:text-white">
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
              onClick={handleResetFilters}
              className="ml-auto text-ink-muted hover:text-accent-cyan underline text-[11px]"
            >
              Reset all
            </button>
          </div>
        )}
      </div>

      {/* ALERT TABLE */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="border-b border-border bg-base/40 px-5 py-4">
          <h2 className="font-display text-base font-semibold text-ink-primary flex items-center gap-2">
            <FiBell className="text-accent-cyan" size={18} />
            Stored Alert Records
          </h2>
          <p className="text-xs text-ink-secondary">Persisted threshold events and sensor alerts</p>
        </div>

        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-border bg-base/60 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="py-3.5 pl-4 pr-3 sm:pl-6">Alert ID</th>
                <th className="px-3 py-3.5">Severity</th>
                <th className="px-3 py-3.5">Motor</th>
                <th className="px-3 py-3.5">Alert Type</th>
                <th className="px-3 py-3.5">Detected Value</th>
                <th className="px-3 py-3.5">Threshold</th>
                <th className="px-3 py-3.5">Time</th>
                <th className="px-3 py-3.5">Status</th>
                <th className="py-3.5 pl-3 pr-4 text-right sm:pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 font-medium text-ink-primary">
              {loading ? (
                <tr><td colSpan={9} className="py-12 text-center text-ink-muted">Loading alerts...</td></tr>
              ) : error ? (
                <tr><td colSpan={9} className="py-12 text-center text-status-critical">Alert records are unavailable.</td></tr>
              ) : filteredAlerts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-ink-muted">
                    {alerts.length ? 'No alerts match the selected search or filters.' : 'No alerts have been recorded yet.'}
                  </td>
                </tr>
              ) : (
                filteredAlerts.map((alert) => {
                  // Severity visual indicators
                  const severityConfig =
                    alert.severity === 'Critical'
                      ? {
                          badge: 'bg-status-critical/10 text-status-critical border-status-critical/20',
                          dot: 'bg-status-critical animate-ping',
                        }
                      : alert.severity === 'High'
                      ? {
                          badge: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
                          dot: 'bg-orange-500',
                        }
                      : alert.severity === 'Medium'
                      ? {
                          badge: 'bg-status-warning/10 text-status-warning border-status-warning/20',
                          dot: 'bg-status-warning',
                        }
                      : {
                          badge: 'bg-status-healthy/10 text-status-healthy border-status-healthy/20',
                          dot: 'bg-status-healthy',
                        }

                  // Status Badge styling
                  const statusBadge =
                    alert.status === 'Active'
                      ? 'bg-status-critical/15 text-status-critical'
                      : alert.status === 'Acknowledged'
                      ? 'bg-status-warning/15 text-status-warning'
                      : 'bg-status-healthy/15 text-status-healthy'

                  return (
                    <tr
                      key={alert.alertId}
                      className={`group transition-colors ${
                        selectedAlert?.alertId === alert.alertId
                          ? 'bg-accent-cyan/10'
                          : 'hover:bg-surface-light/50'
                      }`}
                    >
                      {/* Alert ID */}
                      <td className="py-4 pl-4 pr-3 font-mono font-bold text-accent-cyan sm:pl-6">
                        {alert.alertId}
                      </td>

                      {/* Severity */}
                      <td className="px-3 py-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${severityConfig.badge}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${severityConfig.dot}`} />
                          {alert.severity}
                        </span>
                      </td>

                      {/* Motor (Clickable Motor ID) */}
                      <td className="px-3 py-4">
                        <p className="font-semibold text-ink-primary">{alert.motorName}</p>
                        <button
                          onClick={() => navigate(`/motors/${alert.motorId}`)}
                          className="font-mono text-[11px] font-bold text-accent-cyan hover:underline hover:text-white transition-colors inline-flex items-center gap-1"
                          title={`View details for motor ${alert.motorId}`}
                        >
                          <span>{alert.motorId}</span>
                          <FiArrowUpRight size={12} />
                        </button>
                      </td>

                      {/* Alert Type */}
                      <td className="px-3 py-4 font-medium text-ink-primary">
                        {alert.type}
                      </td>

                      {/* Detected Value */}
                      <td className="px-3 py-4 font-mono font-bold">
                        <span
                          className={
                            alert.severity === 'Critical'
                              ? 'text-status-critical'
                              : alert.severity === 'High'
                              ? 'text-orange-400'
                              : alert.severity === 'Medium'
                              ? 'text-status-warning'
                              : 'text-status-healthy'
                          }
                        >
                          {alert.value}
                        </span>
                      </td>

                      {/* Threshold */}
                      <td className="px-3 py-4 font-mono text-xs text-ink-muted">
                        {alert.threshold}
                      </td>

                      {/* Time */}
                      <td className="px-3 py-4 text-xs text-ink-muted">
                        {alert.time}
                      </td>

                      {/* Status */}
                      <td className="px-3 py-4">
                        <span className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${statusBadge}`}>
                          {alert.status}
                        </span>
                      </td>

                      {/* Actions: View | Create Maintenance | Acknowledge | Resolve */}
                      <td className="py-4 pl-3 pr-4 text-right sm:pr-6">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Button */}
                          <button
                            onClick={() => setSelectedAlert(alert)}
                            className="inline-flex items-center gap-1 rounded-lg border border-border bg-base px-2.5 py-1 text-xs font-medium text-ink-primary transition-all hover:border-accent-cyan/50 hover:bg-accent-cyan/10 hover:text-accent-cyan"
                            title="View Alert Details"
                          >
                            <FiEye size={13} />
                            <span>View</span>
                          </button>

                          {/* Create Maintenance Action (Critical & High alerts) */}
                          {(alert.severity === 'Critical' || alert.severity === 'High') && (
                            <button
                              onClick={() => handleCreateMaintenance(alert)}
                              className="inline-flex items-center gap-1 rounded-lg border border-accent-cyan/40 bg-accent-cyan/10 px-2.5 py-1 text-xs font-semibold text-accent-cyan transition-all hover:bg-accent-cyan hover:text-base-900"
                              title="Create Maintenance Work Order"
                            >
                              <FiTool size={13} />
                              <span>Create Maintenance</span>
                            </button>
                          )}

                          {/* Acknowledge Button (Active -> Acknowledged) */}
                          {alert.status === 'Active' && (
                            <button
                              onClick={() => handleAcknowledge(alert)}
                              disabled={savingAlertId === alert.id}
                              className="inline-flex items-center gap-1 rounded-lg border border-status-warning/30 bg-status-warning/10 px-2.5 py-1 text-xs font-semibold text-status-warning transition-all hover:bg-status-warning hover:text-base-900"
                              title="Acknowledge Alert"
                            >
                              <FiCheck size={13} />
                              <span>Acknowledge</span>
                            </button>
                          )}

                          {/* Resolve Button (Active/Acknowledged -> Resolved) */}
                          {alert.status !== 'Resolved' && (
                            <button
                              onClick={() => handleResolve(alert)}
                              disabled={savingAlertId === alert.id}
                              className="inline-flex items-center gap-1 rounded-lg border border-status-healthy/30 bg-status-healthy/10 px-2.5 py-1 text-xs font-semibold text-status-healthy transition-all hover:bg-status-healthy hover:text-base-900"
                              title="Mark as Resolved"
                            >
                              <FiCheckCircle size={13} />
                              <span>Resolve</span>
                            </button>
                          )}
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
          <span>{loading || error ? 'Alert record count unavailable' : `Showing ${filteredAlerts.length} of ${alerts.length} alerts`}</span>
          <span className="hidden sm:inline">Persisted alert records from the backend</span>
        </div>
      </div>

      {/* VIEW ALERT DETAILS MODAL */}
      {selectedAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-glow animate-fade-up">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-accent-cyan">{selectedAlert.alertId}</span>
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                    selectedAlert.status === 'Active'
                      ? 'bg-status-critical/15 text-status-critical'
                      : selectedAlert.status === 'Acknowledged'
                      ? 'bg-status-warning/15 text-status-warning'
                      : 'bg-status-healthy/15 text-status-healthy'
                  }`}
                >
                  {selectedAlert.status}
                </span>
              </div>
              <button
                onClick={() => setSelectedAlert(null)}
                className="text-ink-muted hover:text-ink-primary"
              >
                <FiX size={18} />
              </button>
            </div>

            <div className="py-5 space-y-4 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-border/80 bg-base/50 p-3.5">
                <div className="flex items-start gap-3">
                  <FiCpu size={20} className="text-accent-cyan shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-display text-sm font-bold text-ink-primary">{selectedAlert.motorName}</h4>
                    <button
                      onClick={() => {
                        setSelectedAlert(null)
                        navigate(`/motors/${selectedAlert.motorId}`)
                      }}
                      className="font-mono text-[11px] text-accent-cyan hover:underline font-semibold inline-flex items-center gap-1"
                    >
                      <span>{selectedAlert.motorId}</span>
                      <FiArrowUpRight size={12} />
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedAlert(null)
                    navigate(`/motors/${selectedAlert.motorId}`)
                  }}
                  className="rounded-lg border border-border bg-base px-2.5 py-1 text-[11px] font-semibold text-accent-cyan hover:bg-accent-cyan/10"
                >
                  Go to Motor Details
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border/70 bg-base/50 p-3">
                  <span className="text-ink-muted block text-[10px]">Alert Type</span>
                  <span className="font-semibold text-ink-primary">{selectedAlert.type}</span>
                </div>
                <div className="rounded-xl border border-border/70 bg-base/50 p-3">
                  <span className="text-ink-muted block text-[10px]">Severity Level</span>
                  <span
                    className={`font-semibold ${
                      selectedAlert.severity === 'Critical'
                        ? 'text-status-critical'
                        : selectedAlert.severity === 'High'
                        ? 'text-orange-400'
                        : selectedAlert.severity === 'Medium'
                        ? 'text-status-warning'
                        : 'text-status-healthy'
                    }`}
                  >
                    {selectedAlert.severity}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border/70 bg-base/50 p-3">
                  <span className="text-ink-muted block text-[10px]">Detected Sensor Value</span>
                  <span className="font-mono text-sm font-bold text-status-critical">{selectedAlert.value}</span>
                </div>
                <div className="rounded-xl border border-border/70 bg-base/50 p-3">
                  <span className="text-ink-muted block text-[10px]">Configured Threshold Limit</span>
                  <span className="font-mono text-sm font-semibold text-ink-secondary">{selectedAlert.threshold}</span>
                </div>
              </div>

              <div className="rounded-xl border border-border/70 bg-base/50 p-3.5 space-y-1">
                <span className="text-ink-muted block text-[10px]">Telemetry Description & Diagnosis</span>
                <p className="text-ink-primary leading-relaxed">{selectedAlert.description}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
              <span className="flex items-center gap-1 text-[11px] text-ink-muted">
                <FiClock size={13} />
                Detected {selectedAlert.time}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                {(selectedAlert.severity === 'Critical' || selectedAlert.severity === 'High') && (
                  <button
                    onClick={() => {
                      const target = selectedAlert
                      setSelectedAlert(null)
                      handleCreateMaintenance(target)
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-accent-cyan/15 border border-accent-cyan/30 px-3 py-1.5 text-xs font-semibold text-accent-cyan hover:bg-accent-cyan hover:text-base-900 transition-all"
                  >
                    <FiTool size={14} />
                    Create Maintenance
                  </button>
                )}

                {selectedAlert.status === 'Active' && (
                  <button
                    onClick={() => handleAcknowledge(selectedAlert)}
                    disabled={savingAlertId === selectedAlert.id}
                    className="inline-flex items-center gap-1 rounded-xl bg-status-warning/15 border border-status-warning/30 px-3 py-1.5 text-xs font-semibold text-status-warning hover:bg-status-warning hover:text-base-900 transition-all"
                  >
                    <FiCheck size={14} />
                    Acknowledge
                  </button>
                )}

                {selectedAlert.status !== 'Resolved' && (
                  <button
                    onClick={() => handleResolve(selectedAlert)}
                    disabled={savingAlertId === selectedAlert.id}
                    className="inline-flex items-center gap-1 rounded-xl bg-status-healthy/15 border border-status-healthy/30 px-3 py-1.5 text-xs font-semibold text-status-healthy hover:bg-status-healthy hover:text-base-900 transition-all"
                  >
                    <FiCheckCircle size={14} />
                    Resolve Alert
                  </button>
                )}

                <button
                  onClick={() => setSelectedAlert(null)}
                  className="rounded-xl border border-border px-3 py-1.5 text-xs font-medium text-ink-secondary hover:bg-surface-light"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
