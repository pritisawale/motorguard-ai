import { useState, useEffect } from 'react'
import { FiMenu, FiSearch, FiCommand, FiShield, FiUser } from 'react-icons/fi'
import PlantSelector from '../common/PlantSelector.jsx'
import NotificationMenu from '../common/NotificationMenu.jsx'

export default function Navbar({
  onMobileMenuClick,
  onToggleSidebarCollapse,
  collapsed = false,
  user = { name: 'Operator', role: 'Maintenance Engineer', initials: 'OP' },
}) {
  const [searchQuery, setSearchQuery] = useState('')

  // Shortcut key focus for search bar (Ctrl + K or Cmd + K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        document.getElementById('nav-search-input')?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-base/85 px-4 backdrop-blur-md sm:px-6">
      {/* Left items: Mobile menu button & Search input */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          onClick={onMobileMenuClick}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-ink-secondary transition-colors hover:border-border-light hover:text-ink-primary lg:hidden"
          aria-label="Toggle menu"
        >
          <FiMenu size={18} />
        </button>

        {/* Global Search Bar */}
        <div className="relative w-full max-w-md">
          <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" size={15} />
          <input
            id="nav-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search motor ID, zone, alerts, or work orders..."
            className="w-full rounded-xl border border-border bg-surface py-2 pl-9 pr-16 text-xs text-ink-primary placeholder:text-ink-muted transition-colors focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20"
          />
          <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-0.5 rounded border border-border bg-base px-1.5 py-0.5 text-[10px] font-mono text-ink-muted">
            <FiCommand size={10} />
            <span>K</span>
          </div>
        </div>
      </div>

      {/* Right items: Plant Selector, Notifications, Role Badge & User Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 ml-2">
        {/* Plant Indicator Dropdown */}
        <PlantSelector />

        {/* Notifications */}
        <NotificationMenu />

        {/* Role Badge (Desktop) */}
        <div className="hidden lg:flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-ink-secondary">
          <span className="h-1.5 w-1.5 rounded-full bg-status-healthy animate-pulse-dot" />
          <FiShield className="text-accent-cyan" size={13} />
          <span className="font-medium text-ink-primary">{user.role}</span>
        </div>

        {/* User Avatar */}
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-accent-cyan to-accent-blue text-xs font-bold text-base-900 shadow-glow ring-2 ring-surface">
          {user.initials || 'RK'}
        </div>
      </div>
    </header>
  )
}
