import { useState, useEffect } from 'react'
import { useNavigate, Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import Navbar from './Navbar.jsx'
import { getCurrentUserSession, logoutUserSession } from '../../utils/auth.js'

export default function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [user, setUser] = useState(() => getCurrentUserSession() || {
    name: 'Operator',
    role: 'Maintenance Engineer',
    initials: 'OP',
  })
  const navigate = useNavigate()

  useEffect(() => {
    const activeSession = getCurrentUserSession()
    if (activeSession) {
      setUser(activeSession)
    }
  }, [])

  const handleLogout = () => {
    logoutUserSession()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen bg-base text-ink-primary selection:bg-accent-cyan/25 selection:text-white overflow-x-hidden">
      {/* Sidebar Navigation */}
      <Sidebar
        open={mobileMenuOpen}
        collapsed={sidebarCollapsed}
        onClose={() => setMobileMenuOpen(false)}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        onLogout={handleLogout}
        user={user}
      />

      {/* Main Container */}
      <div className="flex min-h-screen flex-1 flex-col min-w-0">
        <Navbar
          onMobileMenuClick={() => setMobileMenuOpen(true)}
          onToggleSidebarCollapse={() => setSidebarCollapsed((v) => !v)}
          collapsed={sidebarCollapsed}
          user={user}
        />

        {/* Content View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 animate-fade-up">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
