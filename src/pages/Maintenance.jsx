import { useState, useMemo, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import {
  FiTool,
  FiCalendar,
  FiClock,
  FiCheckCircle,
  FiAlertTriangle,
  FiSearch,
  FiFilter,
  FiPlus,
  FiUser,
  FiChevronDown,
  FiX,
  FiFileText,
  FiArrowUpRight,
  FiShield,
  FiSliders,
} from 'react-icons/fi'
import { api } from '../services/api.js'
import { useApiCollection } from '../hooks/useApiCollection.js'
import ApiNotice from '../components/common/ApiNotice.jsx'
import { mapMaintenanceRecord } from '../utils/apiMappers.js'

export default function Maintenance() {
  const location = useLocation()
  const { items: records, loading, error, reload } = useApiCollection('maintenance')
  const allOrders = useMemo(() => records.map(mapMaintenanceRecord), [records])
  const summary = useMemo(() => ({
    scheduled: allOrders.filter((order) => order.status === 'Scheduled').length,
    inProgress: allOrders.filter((order) => order.status === 'In Progress').length,
    completed: allOrders.filter((order) => order.status === 'Completed').length,
    overdue: allOrders.filter((order) => order.status === 'Overdue').length,
  }), [allOrders])

  // Filter & Search state
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [selectedPriority, setSelectedPriority] = useState('All')
  const [selectedType, setSelectedType] = useState('All')
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState(null)

  // Work Order Form State
  const [formState, setFormState] = useState({
    motorId: '',
    motorName: '',
    type: 'Predictive',
    priority: 'High',
    scheduledDate: new Date().toISOString().split('T')[0],
    technician: 'Alex Mercer',
    notes: '',
  })

  const handleCreateWorkOrder = async () => {
    setSaving(true)
    setActionError(null)
    try {
      await api.maintenance.create(formState)
      setCreateModalOpen(false)
      setFormState({
        motorId: '',
        motorName: '',
        type: 'Predictive',
        priority: 'High',
        scheduledDate: new Date().toISOString().split('T')[0],
        technician: 'Alex Mercer',
        notes: '',
      })
      await reload()
    } catch (requestError) {
      setActionError(requestError)
    } finally {
      setSaving(false)
    }
  }

  // Auto open & pre-fill modal if navigated with state from Alerts page
  useEffect(() => {
    if (location.state?.createWorkOrder) {
      setFormState({
        motorId: location.state.motorId || '',
        motorName: location.state.motorName || '',
        type: location.state.type || 'Emergency',
        priority: location.state.priority || 'Critical',
        scheduledDate: new Date().toISOString().split('T')[0],
        technician: 'Alex Mercer',
        notes: location.state.notes || '',
      })
      setCreateModalOpen(true)
    }
  }, [location.state])

  // Filtered Work Orders
  const filteredOrders = useMemo(() => {
    return allOrders.filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.motorId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.motorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.technician.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.notes.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesStatus = selectedStatus === 'All' || order.status === selectedStatus
      const matchesPriority = selectedPriority === 'All' || order.priority === selectedPriority
      const matchesType = selectedType === 'All' || order.type === selectedType

      return matchesSearch && matchesStatus && matchesPriority && matchesType
    })
  }, [allOrders, searchQuery, selectedStatus, selectedPriority, selectedType])

  return (
    <div className="space-y-6 animate-fade-up">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
              Maintenance Management
            </h1>
            <span className="rounded-full bg-accent-cyan/10 px-2.5 py-0.5 text-xs font-semibold text-accent-cyan border border-accent-cyan/20">
              Work Orders
            </span>
          </div>
          <p className="mt-1 text-xs text-ink-secondary sm:text-sm">
            Plan, track and manage preventive and predictive maintenance activities.
          </p>
        </div>

        {/* Primary Action Button */}
        <button
          onClick={() => setCreateModalOpen(true)}
          className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-blue px-4 py-2.5 text-xs font-semibold text-base-900 shadow-glow transition-all active:scale-[0.99] sm:text-sm shrink-0"
        >
          <FiPlus size={18} className="transition-transform group-hover:rotate-90" />
          <span>+ Create Work Order</span>
        </button>
      </div>

      <ApiNotice loading={loading} error={error} onRetry={reload} />
      <ApiNotice error={actionError} />

      {/* SUMMARY CARDS GRID (4 CARDS) */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
        {/* Scheduled Maintenance */}
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Scheduled Maintenance</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-cyan/10 text-accent-cyan">
              <FiCalendar size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink-primary sm:text-3xl">
              {summary.scheduled}
            </span>
            <span className="text-[11px] font-medium text-accent-cyan">Upcoming</span>
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">Planned queue</p>
        </div>

        {/* In Progress */}
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">In Progress</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-status-warning/10 text-status-warning">
              <FiClock size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-status-warning sm:text-3xl">
              {summary.inProgress}
            </span>
            <span className="text-[11px] font-medium text-status-warning">Active work</span>
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">Technicians dispatched</p>
        </div>

        {/* Completed */}
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Completed</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-status-healthy/10 text-status-healthy">
              <FiCheckCircle size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-status-healthy sm:text-3xl">
              {summary.completed}
            </span>
            <span className="text-[11px] font-medium text-status-healthy">Stored records</span>
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">Resolved work orders</p>
        </div>

        {/* Overdue */}
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-border-light">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Overdue</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-status-critical/10 text-status-critical">
              <FiAlertTriangle size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-status-critical sm:text-3xl">
              {summary.overdue}
            </span>
            <span className="text-[11px] font-medium text-status-critical animate-pulse">Action required</span>
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">Exceeded target date</p>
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
              placeholder="Search Motor ID, Work Order, or Technician..."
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

          {/* Filters Group */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Status Filter */}
            <div className="relative">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="appearance-none rounded-xl border border-border bg-base py-2 pl-3 pr-8 text-xs font-medium text-ink-primary focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20"
              >
                <option value="All">All Statuses</option>
                <option value="Scheduled">Scheduled</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Overdue">Overdue</option>
              </select>
              <FiChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted" size={14} />
            </div>

            {/* Priority Filter */}
            <div className="relative">
              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="appearance-none rounded-xl border border-border bg-base py-2 pl-3 pr-8 text-xs font-medium text-ink-primary focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20"
              >
                <option value="All">All Priorities</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
              <FiChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted" size={14} />
            </div>

            {/* Maintenance Type Filter */}
            <div className="relative">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="appearance-none rounded-xl border border-border bg-base py-2 pl-3 pr-8 text-xs font-medium text-ink-primary focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20"
              >
                <option value="All">All Types</option>
                <option value="Preventive">Preventive</option>
                <option value="Predictive">Predictive</option>
                <option value="Inspection">Inspection</option>
                <option value="Emergency">Emergency</option>
              </select>
              <FiChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted" size={14} />
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {(selectedStatus !== 'All' || selectedPriority !== 'All' || selectedType !== 'All' || searchQuery) && (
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
            {selectedPriority !== 'All' && (
              <span className="inline-flex items-center gap-1 rounded-md bg-accent-cyan/10 px-2 py-0.5 font-medium text-accent-cyan">
                Priority: {selectedPriority}
                <button onClick={() => setSelectedPriority('All')} className="hover:text-white">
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
              onClick={() => {
                setSelectedStatus('All')
                setSelectedPriority('All')
                setSelectedType('All')
                setSearchQuery('')
              }}
              className="ml-auto text-ink-muted hover:text-accent-cyan underline text-[11px]"
            >
              Reset all
            </button>
          </div>
        )}
      </div>

      {/* WORK ORDER SCHEDULE TABLE */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="border-b border-border bg-base/40 px-5 py-4">
          <h2 className="font-display text-base font-semibold text-ink-primary flex items-center gap-2">
            <FiTool className="text-accent-cyan" size={18} />
            Work Order Schedule
          </h2>
          <p className="text-xs text-ink-secondary">Stored work orders and technician allocations</p>
        </div>

        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-border bg-base/60 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="py-3.5 pl-4 pr-3 sm:pl-6">Work Order ID</th>
                <th className="px-3 py-3.5">Motor ID</th>
                <th className="px-3 py-3.5">Motor Name</th>
                <th className="px-3 py-3.5">Maintenance Type</th>
                <th className="px-3 py-3.5">Priority</th>
                <th className="px-3 py-3.5">Scheduled Date</th>
                <th className="px-3 py-3.5">Technician</th>
                <th className="px-3 py-3.5">Status</th>
                <th className="py-3.5 pl-3 pr-4 text-right sm:pr-6">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 font-medium text-ink-primary">
              {loading ? (
                <tr><td colSpan={9} className="py-12 text-center text-ink-muted">Loading maintenance records...</td></tr>
              ) : error ? (
                <tr><td colSpan={9} className="py-12 text-center text-status-critical">Maintenance records are unavailable.</td></tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-ink-muted">
                    {allOrders.length ? 'No work orders match the selected search or filters.' : 'No maintenance records have been created yet.'}
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  // Status Badge Styling
                  const statusBadge =
                    order.status === 'Completed'
                      ? 'bg-status-healthy/10 text-status-healthy border-status-healthy/20'
                      : order.status === 'In Progress'
                      ? 'bg-status-warning/10 text-status-warning border-status-warning/20'
                      : order.status === 'Overdue'
                      ? 'bg-status-critical/10 text-status-critical border-status-critical/20'
                      : 'bg-accent-cyan/10 text-accent-cyan border-accent-cyan/20'

                  // Priority Badge Styling
                  const priorityBadge =
                    order.priority === 'Critical'
                      ? 'bg-status-critical/15 text-status-critical'
                      : order.priority === 'High'
                      ? 'bg-orange-500/15 text-orange-400'
                      : order.priority === 'Medium'
                      ? 'bg-status-warning/15 text-status-warning'
                      : 'bg-status-healthy/15 text-status-healthy'

                  // Type Badge Styling
                  const typeBadge =
                    order.type === 'Emergency'
                      ? 'text-status-critical font-bold'
                      : order.type === 'Predictive'
                      ? 'text-accent-cyan font-bold'
                      : order.type === 'Inspection'
                      ? 'text-accent-blue'
                      : 'text-ink-secondary'

                  return (
                    <tr key={order.id} className="group transition-colors hover:bg-surface-light/50">
                      {/* Work Order ID */}
                      <td className="py-4 pl-4 pr-3 font-mono font-bold text-accent-cyan sm:pl-6">
                        {order.id}
                      </td>

                      {/* Motor ID */}
                      <td className="px-3 py-4 font-mono font-semibold text-ink-primary">
                        {order.motorId}
                      </td>

                      {/* Motor Name */}
                      <td className="px-3 py-4 font-semibold text-ink-primary">
                        <p>{order.motorName}</p>
                      </td>

                      {/* Maintenance Type */}
                      <td className="px-3 py-4">
                        <span className={`text-xs ${typeBadge}`}>{order.type}</span>
                      </td>

                      {/* Priority */}
                      <td className="px-3 py-4">
                        <span className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${priorityBadge}`}>
                          {order.priority}
                        </span>
                      </td>

                      {/* Scheduled Date */}
                      <td className="px-3 py-4 font-mono text-xs text-ink-primary">
                        {order.scheduledDate}
                      </td>

                      {/* Technician */}
                      <td className="px-3 py-4">
                        <span className="flex items-center gap-1.5 text-xs text-ink-primary">
                          <FiUser size={13} className="text-ink-muted shrink-0" />
                          {order.technician}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-3 py-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${statusBadge}`}>
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              order.status === 'Completed'
                                ? 'bg-status-healthy'
                                : order.status === 'In Progress'
                                ? 'bg-status-warning'
                                : order.status === 'Overdue'
                                ? 'bg-status-critical animate-ping'
                                : 'bg-accent-cyan'
                            }`}
                          />
                          {order.status}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="py-4 pl-3 pr-4 text-right sm:pr-6">
                        <button
                          onClick={() => alert(`Work Order Details: ${order.id}\nMotor: ${order.motorName}\nNotes: ${order.notes}`)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-base px-3 py-1.5 text-xs font-medium text-ink-primary transition-all hover:border-accent-cyan/50 hover:bg-accent-cyan/10 hover:text-accent-cyan"
                        >
                          <span>Manage</span>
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
          <span>{loading || error ? 'Maintenance record count unavailable' : `Showing ${filteredOrders.length} of ${allOrders.length} work orders`}</span>
          <span className="hidden sm:inline">Persisted maintenance records from the backend</span>
        </div>
      </div>

      {/* CREATE WORK ORDER MODAL (UI ONLY) */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-glow animate-fade-up">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-display text-base font-semibold text-ink-primary flex items-center gap-2">
                <FiTool className="text-accent-cyan" size={18} />
                Create New Work Order
              </h3>
              <button onClick={() => setCreateModalOpen(false)} className="text-ink-muted hover:text-ink-primary">
                <FiX size={18} />
              </button>
            </div>

            <div className="py-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-ink-secondary mb-1">Target Motor ID</label>
                  <input
                    type="text"
                    value={formState.motorId}
                    onChange={(e) => setFormState({ ...formState, motorId: e.target.value })}
                    placeholder="e.g. MTR-009"
                    className="w-full rounded-lg border border-border bg-base p-2 text-ink-primary"
                  />
                </div>
                <div>
                  <label className="block font-medium text-ink-secondary mb-1">Motor Name</label>
                  <input
                    type="text"
                    value={formState.motorName}
                    onChange={(e) => setFormState({ ...formState, motorName: e.target.value })}
                    placeholder="e.g. Cooling Pump Motor"
                    className="w-full rounded-lg border border-border bg-base p-2 text-ink-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-ink-secondary mb-1">Maintenance Type</label>
                  <select
                    value={formState.type}
                    onChange={(e) => setFormState({ ...formState, type: e.target.value })}
                    className="w-full rounded-lg border border-border bg-base p-2 text-ink-primary"
                  >
                    <option value="Emergency">Emergency</option>
                    <option value="Predictive">Predictive</option>
                    <option value="Preventive">Preventive</option>
                    <option value="Inspection">Inspection</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-ink-secondary mb-1">Priority Level</label>
                  <select
                    value={formState.priority}
                    onChange={(e) => setFormState({ ...formState, priority: e.target.value })}
                    className="w-full rounded-lg border border-border bg-base p-2 text-ink-primary"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-ink-secondary mb-1">Scheduled Date</label>
                  <input
                    type="date"
                    value={formState.scheduledDate}
                    onChange={(e) => setFormState({ ...formState, scheduledDate: e.target.value })}
                    className="w-full rounded-lg border border-border bg-base p-2 text-ink-primary"
                  />
                </div>
                <div>
                  <label className="block font-medium text-ink-secondary mb-1">Assigned Technician</label>
                  <input
                    type="text"
                    value={formState.technician}
                    onChange={(e) => setFormState({ ...formState, technician: e.target.value })}
                    placeholder="e.g. Alex Mercer"
                    className="w-full rounded-lg border border-border bg-base p-2 text-ink-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-ink-secondary mb-1">Maintenance Notes & Instructions</label>
                <textarea
                  rows={3}
                  value={formState.notes}
                  onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
                  placeholder="Describe inspection steps, required replacement parts, or safety procedures..."
                  className="w-full rounded-lg border border-border bg-base p-2 text-ink-primary"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <button
                onClick={() => { setCreateModalOpen(false); setActionError(null) }}
                className="rounded-lg border border-border px-4 py-2 text-xs font-medium text-ink-secondary hover:bg-surface-light"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateWorkOrder}
                disabled={saving}
                className="rounded-lg bg-accent-cyan px-4 py-2 text-xs font-semibold text-base-900 shadow-glow"
              >
                {saving ? 'Saving...' : 'Create Work Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
