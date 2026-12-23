import { useMemo } from 'react'
import { NavLink, Link } from 'react-router-dom'
import {
  FiGrid,
  FiActivity,
  FiTrendingUp,
  FiTool,
  FiBell,
  FiPieChart,
  FiSettings,
  FiLogOut,
  FiX,
  FiCpu,
  FiChevronLeft,
  FiChevronRight,
  FiShield,
} from 'react-icons/fi'
import { useApiCollection } from '../../hooks/useApiCollection.js'
import { mapMotor } from '../../utils/apiMappers.js'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: FiGrid },
  { to: '/motors', label: 'Motors', icon: FiActivity },
  { to: '/predictions', label: 'Predictions', icon: FiTrendingUp },
  { to: '/maintenance', label: 'Maintenance', icon: FiTool },
  { to: '/alerts', label: 'Alerts', icon: FiBell },
  { to: '/analytics', label: 'Analytics', icon: FiPieChart },
  { to: '/settings', label: 'Settings', icon: FiSettings },
]

export default function Sidebar({
  open = false,
  collapsed = false,
  onClose,
  onToggleCollapse,
  onLogout,
  user = { name: 'Operator', role: 'Maintenance Engineer', initials: 'OP' },
}) {
  const { items: motorRecords, loading, error } = useApiCollection('motors')
  const motors = useMemo(() => motorRecords.map(mapMotor), [motorRecords])
  const fleetHealth = useMemo(() => {
    if (!motors.length) return null
    return motors.reduce((total, motor) => total + motor.healthScore, 0) / motors.length
  }, [motors])

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-surface transition-all duration-300 ease-in-out lg:static ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        } ${open ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <Link to="/" className="flex items-center gap-3 overflow-hidden group">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent-cyan to-accent-blue text-base-900 shadow-glow transition-transform group-hover:scale-105">
              <FiCpu size={19} />
            </div>
            {(!collapsed || open) && (
              <div className="min-w-0 leading-tight">
                <p className="font-display text-sm font-semibold tracking-wide text-ink-primary">
                  MotorGuard <span className="text-accent-cyan">AI</span>
                </p>
                <p className="text-[10px] uppercase tracking-widest text-ink-muted">Predictive System</p>
              </div>
            )}
          </Link>

          {/* Desktop Collapse Button */}
          <button
            onClick={onToggleCollapse}
            className="hidden h-7 w-7 items-center justify-center rounded-lg border border-border text-ink-muted transition-colors hover:border-border-light hover:bg-surface-light hover:text-ink-primary lg:flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <FiChevronRight size={15} /> : <FiChevronLeft size={15} />}
          </button>

          {/* Mobile Close Button */}
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-secondary hover:bg-surface-light hover:text-ink-primary lg:hidden"
            aria-label="Close menu"
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4 scrollbar-thin">
          {(!collapsed || open) && (
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
              Main Operations
            </p>
          )}

          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `group relative flex items-center gap-3.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-accent-cyan/10 text-accent-cyan font-semibold shadow-[inset_0_0_0_1px_rgba(34,211,238,0.25)]'
                    : 'text-ink-secondary hover:bg-surface-light/80 hover:text-ink-primary'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={18}
                    className={`shrink-0 transition-colors ${
                      isActive ? 'text-accent-cyan' : 'text-ink-muted group-hover:text-ink-primary'
                    }`}
                  />
                  {(!collapsed || open) && <span className="truncate">{label}</span>}
                  {isActive && (!collapsed || open) && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-accent-cyan shadow-[0_0_8px_#22D3EE]" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Fleet Status Badge (Expanded only) */}
        {(!collapsed || open) && (
          <div className="mx-3 my-2 rounded-xl border border-border/80 bg-base/60 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-ink-secondary font-medium">
                <FiShield size={13} className="text-accent-cyan" />
                Average Fleet Health
              </span>
              <span className="font-mono font-bold text-status-healthy" title={error ? 'Motor records are unavailable' : undefined}>
                {loading || error || fleetHealth === null ? '—' : `${fleetHealth.toFixed(1)}%`}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-lighter">
              <div
                className="h-full bg-gradient-to-r from-accent-cyan to-accent-blue rounded-full"
                style={{ width: `${loading || error ? 0 : fleetHealth || 0}%` }}
              />
            </div>
          </div>
        )}

        {/* User Profile & Logout Section */}
        <div className="border-t border-border p-3">
          <div className={`flex items-center gap-3 rounded-xl p-2 ${collapsed && !open ? 'justify-center' : ''}`}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent-cyan to-accent-blue text-xs font-semibold text-base-900 shadow-glow">
              {user.initials || 'RK'}
            </div>
            {(!collapsed || open) && (
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-xs font-semibold text-ink-primary">{user.name}</p>
                <p className="truncate text-[10px] text-ink-muted">{user.role}</p>
              </div>
            )}
          </div>

          <button
            onClick={onLogout}
            title={collapsed ? 'Logout' : undefined}
            className={`mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-ink-secondary transition-colors hover:bg-status-critical/10 hover:text-status-critical ${
              collapsed && !open ? 'justify-center' : ''
            }`}
          >
            <FiLogOut size={16} className="shrink-0" />
            {(!collapsed || open) && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  )
}
