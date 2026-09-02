import { useState, useRef, useEffect, useMemo } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { FiBell, FiAlertCircle, FiArrowRight } from 'react-icons/fi'
import { getAlerts } from '../../data/alerts.js'

const ALERTS_STORAGE_KEY = 'mg_alerts_data'
const READ_CRITICAL_STORAGE_KEY = 'mg_read_critical_alerts'

export default function NotificationMenu() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  // Track read critical alert IDs in localStorage
  const [readAlertIds, setReadAlertIds] = useState(() => {
    try {
      const saved = localStorage.getItem(READ_CRITICAL_STORAGE_KEY)
      if (saved) return JSON.parse(saved)
    } catch (e) {
      console.error('Error reading read critical alerts from localStorage:', e)
    }
    return []
  })

  // Read raw alerts from localStorage or fallback to mock dataset
  const allAlerts = useMemo(() => {
    try {
      const saved = localStorage.getItem(ALERTS_STORAGE_KEY)
      if (saved) return JSON.parse(saved)
    } catch (e) {
      console.error('Error reading alerts for NotificationMenu:', e)
    }
    return getAlerts()
  }, [open])

  // Filter ONLY active critical alerts requiring immediate action (max 3)
  const criticalAlerts = useMemo(() => {
    return allAlerts
      .filter((alert) => alert.severity === 'Critical' && alert.status === 'Active')
      .slice(0, 3)
  }, [allAlerts])

  // Compute UNREAD active critical alert count ONLY
  const unreadCriticalCount = useMemo(() => {
    return allAlerts.filter(
      (alert) =>
        alert.severity === 'Critical' &&
        alert.status === 'Active' &&
        !readAlertIds.includes(alert.alertId)
    ).length
  }, [allAlerts, readAlertIds])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // STEP 3: When a critical notification is opened, mark it as read & update unread badge
  const handleNotificationClick = (alertId) => {
    if (!readAlertIds.includes(alertId)) {
      const updatedRead = [...readAlertIds, alertId]
      setReadAlertIds(updatedRead)
      try {
        localStorage.setItem(READ_CRITICAL_STORAGE_KEY, JSON.stringify(updatedRead))
      } catch (e) {
        console.error('Error saving read critical alert to localStorage:', e)
      }
    }
    setOpen(false)
    navigate('/alerts', { state: { highlightAlertId: alertId } })
  }

  // STEP 2 & 3: Clicking "View all critical alerts" navigates to /alerts
  const handleViewAllClick = () => {
    setOpen(false)
    navigate('/alerts')
  }

  return (
    <div className="relative" ref={menuRef}>
      {/* Bell Button with UNREAD Critical Badge */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-ink-secondary transition-all hover:border-border-light hover:bg-surface-light hover:text-ink-primary"
        aria-label="Open notifications"
      >
        <FiBell size={17} />
        {unreadCriticalCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-status-critical text-[10px] font-bold text-white shadow-glow animate-pulse">
            {unreadCriticalCount}
          </span>
        )}
      </button>

      {/* Compact Dropdown */}
      {open && (
        <div className="absolute right-0 mt-2 z-50 w-72 sm:w-80 rounded-xl border border-border bg-surface shadow-glow animate-fade-up">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
            <div className="flex items-center gap-2">
              <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-ink-primary">
                Critical Alerts
              </h3>
              {unreadCriticalCount > 0 && (
                <span className="rounded-full bg-status-critical/10 px-2 py-0.5 text-[10px] font-bold text-status-critical border border-status-critical/20">
                  {unreadCriticalCount} Unread
                </span>
              )}
            </div>
            <button
              onClick={handleViewAllClick}
              className="text-[11px] font-medium text-accent-cyan hover:underline"
            >
              View all
            </button>
          </div>

          {/* Critical Alerts List (Max 3) */}
          <div className="divide-y divide-border/60">
            {criticalAlerts.length === 0 ? (
              <div className="p-4 text-center text-xs text-ink-muted">
                No active critical alerts requiring immediate action.
              </div>
            ) : (
              criticalAlerts.map((alert) => {
                const isUnread = !readAlertIds.includes(alert.alertId)
                return (
                  <div
                    key={alert.alertId}
                    onClick={() => handleNotificationClick(alert.alertId)}
                    className={`p-3 transition-colors cursor-pointer hover:bg-surface-light/60 ${
                      isUnread ? 'bg-status-critical/5' : ''
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      {/* Critical Indicator */}
                      <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-status-critical/10 text-status-critical">
                        <FiAlertCircle size={14} className={isUnread ? 'animate-pulse' : ''} />
                      </div>

                      <div className="min-w-0 flex-1">
                        {/* Motor Name + Unread Dot */}
                        <div className="flex items-center justify-between gap-1">
                          <p className="font-semibold text-xs text-ink-primary truncate">
                            {alert.motorName}
                          </p>
                          {isUnread && (
                            <span
                              className="h-2 w-2 rounded-full bg-status-critical shrink-0"
                              title="Unread notification"
                            />
                          )}
                        </div>

                        {/* Motor ID & Short Alert Type */}
                        <p className="mt-0.5 font-mono text-[11px] text-ink-secondary">
                          <span className="text-accent-cyan font-bold">{alert.motorId}</span> • {alert.type}
                        </p>

                        {/* Time */}
                        <p className="mt-1 text-[10px] text-ink-muted">{alert.time}</p>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {/* Footer - "View all critical alerts" */}
          <div className="border-t border-border bg-base/60 p-2.5 text-center">
            <button
              onClick={handleViewAllClick}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-cyan hover:underline"
            >
              <span>View all critical alerts</span>
              <FiArrowRight size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
