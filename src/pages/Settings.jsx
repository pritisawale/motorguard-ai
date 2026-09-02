import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FiUser,
  FiMail,
  FiBriefcase,
  FiShield,
  FiCheckCircle,
  FiLock,
  FiSave,
  FiEdit2,
  FiX,
  FiBell,
  FiAlertCircle,
  FiTrendingUp,
  FiCalendar,
  FiFileText,
  FiKey,
  FiEye,
  FiEyeOff,
  FiLogOut,
  FiMonitor,
  FiClock,
} from 'react-icons/fi'
import {
  getCurrentUserSession,
  setCurrentUserSession,
  getInitials,
  logoutUserSession,
  updateUserPassword,
} from '../utils/auth.js'

const NOTIF_PREFS_KEY = 'mg_notification_prefs'

export default function Settings() {
  const navigate = useNavigate()

  const [user, setUser] = useState({
    name: 'Operator',
    email: 'operator@plant.com',
    company: 'Industrial Systems',
    role: 'Maintenance Engineer',
    initials: 'OP',
    loginAt: '',
  })

  // Edit profile mode state
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    role: '',
  })

  const [savedSuccess, setSavedSuccess] = useState(false)

  // Notification Preferences state
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(NOTIF_PREFS_KEY)
      if (saved) return JSON.parse(saved)
    } catch (e) {
      console.error('Error reading notification prefs', e)
    }
    return {
      criticalAlerts: true,
      predictiveAlerts: true,
      maintenanceReminders: true,
      weeklyReport: false,
    }
  })

  const [notifSavedSuccess, setNotifSavedSuccess] = useState(false)

  // Security & Password Change state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState(false)

  useEffect(() => {
    const activeSession = getCurrentUserSession()
    if (activeSession) {
      const userData = {
        name: activeSession.name || 'Operator',
        email: activeSession.email || 'operator@plant.com',
        company: activeSession.company || 'Industrial Systems',
        role: activeSession.role || 'Maintenance Engineer',
        initials: activeSession.initials || getInitials(activeSession.name || 'Operator'),
        isDemo: !!activeSession.isDemo,
        loginAt: activeSession.loginAt ? new Date(activeSession.loginAt).toLocaleString() : 'Active now',
      }
      setUser(userData)
      setFormData({
        name: userData.name,
        email: userData.email,
        company: userData.company,
        role: userData.role,
      })
    }
  }, [])

  const handleStartEdit = () => {
    setFormData({
      name: user.name,
      email: user.email,
      company: user.company,
      role: user.role,
    })
    setIsEditing(true)
  }

  const handleCancelEdit = () => {
    setFormData({
      name: user.name,
      email: user.email,
      company: user.company,
      role: user.role,
    })
    setIsEditing(false)
  }

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleToggleNotif = (key) => {
    setNotifications((prev) => {
      const updated = { ...prev, [key]: !prev[key] }
      localStorage.setItem(NOTIF_PREFS_KEY, JSON.stringify(updated))
      return updated
    })
    setNotifSavedSuccess(true)
    setTimeout(() => setNotifSavedSuccess(false), 2500)
  }

  const handleSaveProfile = (e) => {
    e.preventDefault()

    const oldEmail = user.email
    const newEmail = formData.email.trim().toLowerCase() || user.email

    const updatedUser = {
      ...user,
      name: formData.name.trim() || user.name,
      email: newEmail,
      company: formData.company.trim() || user.company,
      role: formData.role || user.role,
      initials: getInitials(formData.name.trim() || user.name),
    }

    // Persist changes to active session & registered user store
    setCurrentUserSession(updatedUser, oldEmail)
    setUser(updatedUser)
    setIsEditing(false)
    setSavedSuccess(true)

    // Trigger window event so layout navbar/sidebar re-sync if listening
    window.dispatchEvent(new Event('storage'))

    setTimeout(() => setSavedSuccess(false), 3500)
  }

  const handleChangePassword = (e) => {
    e.preventDefault()
    setPasswordError('')
    setPasswordSuccess(false)

    if (!passwordForm.currentPassword) {
      setPasswordError('Please enter your current password')
      return
    }

    if (!passwordForm.newPassword) {
      setPasswordError('Please enter a new password')
      return
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters')
      return
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New passwords do not match')
      return
    }

    updateUserPassword(user.email, passwordForm.newPassword)
    setPasswordSuccess(true)
    setPasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    })

    setTimeout(() => setPasswordSuccess(false), 4000)
  }

  const handleSignOut = () => {
    logoutUserSession()
    navigate('/login', { replace: true })
  }

  return (
    <div className="max-w-4xl space-y-6 animate-fade-up">
      {/* PAGE HEADER */}
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
            Settings
          </h1>
          <span className="rounded-full bg-accent-cyan/10 px-2.5 py-0.5 text-xs font-semibold text-accent-cyan border border-accent-cyan/20">
            Profile & Security
          </span>
        </div>
        <p className="mt-1 text-xs text-ink-secondary sm:text-sm">
          Manage your profile, notification triggers, and security authentication credentials.
        </p>
      </div>

      {/* PROFILE HEADER CARD */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-cyan to-accent-blue text-lg font-extrabold text-base-900 shadow-glow shrink-0">
              {user.initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-bold text-ink-primary">{user.name}</h2>
                {user.isDemo && (
                  <span className="rounded bg-accent-cyan/10 px-2 py-0.5 text-[10px] font-semibold text-accent-cyan border border-accent-cyan/20">
                    Demo Mode
                  </span>
                )}
              </div>
              <p className="text-xs text-ink-secondary">{user.email}</p>
              <div className="mt-1 flex items-center gap-2 text-[11px] text-ink-muted">
                <span className="flex items-center gap-1 text-status-healthy font-medium">
                  <span className="h-1.5 w-1.5 rounded-full bg-status-healthy animate-pulse-dot" />
                  Active Session
                </span>
                <span>•</span>
                <span>{user.company}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-border bg-base px-3.5 py-2 text-xs text-ink-secondary w-fit">
              <FiShield size={15} className="text-accent-cyan shrink-0" />
              <span>Role: <strong className="text-ink-primary">{user.role}</strong></span>
            </div>

            {!isEditing && (
              <button
                onClick={handleStartEdit}
                className="inline-flex items-center gap-2 rounded-xl bg-accent-cyan/10 border border-accent-cyan/30 px-3.5 py-2 text-xs font-semibold text-accent-cyan hover:bg-accent-cyan/20 transition-all shadow-sm"
              >
                <FiEdit2 size={14} />
                Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>

      {/* SUCCESS NOTIFICATION */}
      {savedSuccess && (
        <div className="flex items-center gap-2.5 rounded-xl border border-status-healthy/30 bg-status-healthy/10 p-3.5 text-xs font-semibold text-status-healthy animate-fade-up">
          <FiCheckCircle size={18} />
          <span>Profile changes saved successfully! Session and account details updated.</span>
        </div>
      )}

      {/* PROFILE DETAILS & EDIT FORM SECTION */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-border pb-4 mb-5">
          <div>
            <h2 className="font-display text-base font-semibold text-ink-primary flex items-center gap-2">
              <FiUser className="text-accent-cyan" size={18} />
              Profile Details
            </h2>
            <p className="text-xs text-ink-secondary">
              {isEditing
                ? 'Update your operator profile information below'
                : 'Overview of your active profile and role credentials'}
            </p>
          </div>

          {!isEditing ? (
            <button
              onClick={handleStartEdit}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-base px-3 py-1.5 text-xs font-medium text-ink-primary hover:border-accent-cyan/50 hover:bg-accent-cyan/10 hover:text-accent-cyan transition-all"
            >
              <FiEdit2 size={13} />
              <span>Edit Profile</span>
            </button>
          ) : (
            <button
              onClick={handleCancelEdit}
              className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink-primary transition-colors"
            >
              <FiX size={14} />
              Cancel Editing
            </button>
          )}
        </div>

        {!isEditing ? (
          /* READ-ONLY PROFILE VIEW */
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-xl border border-border/70 bg-base/50 p-4 space-y-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                <FiUser size={14} className="text-accent-cyan" />
                Full Name
              </span>
              <p className="font-display text-base font-semibold text-ink-primary">{user.name}</p>
            </div>

            <div className="rounded-xl border border-border/70 bg-base/50 p-4 space-y-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                <FiMail size={14} className="text-accent-cyan" />
                Company Email
              </span>
              <p className="font-mono text-sm font-semibold text-ink-primary">{user.email}</p>
            </div>

            <div className="rounded-xl border border-border/70 bg-base/50 p-4 space-y-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                <FiBriefcase size={14} className="text-accent-cyan" />
                Company / Organization
              </span>
              <p className="font-display text-base font-semibold text-ink-primary">{user.company}</p>
            </div>

            <div className="rounded-xl border border-border/70 bg-base/50 p-4 space-y-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                <FiShield size={14} className="text-accent-cyan" />
                System Role
              </span>
              <p className="font-display text-base font-semibold text-accent-cyan">{user.role}</p>
            </div>
          </div>
        ) : (
          /* EDIT PROFILE FORM */
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Full Name */}
              <div>
                <label htmlFor="edit-name" className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  Full Name <span className="text-status-critical">*</span>
                </label>
                <div className="relative">
                  <FiUser className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" size={16} />
                  <input
                    id="edit-name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Enter full name"
                    className="w-full rounded-xl border border-border bg-base py-2.5 pl-10 pr-3 text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20 sm:text-sm"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="edit-email" className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  Company Email <span className="text-status-critical">*</span>
                </label>
                <div className="relative">
                  <FiMail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" size={16} />
                  <input
                    id="edit-email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="Enter email address"
                    className="w-full rounded-xl border border-border bg-base py-2.5 pl-10 pr-3 text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20 sm:text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Company */}
              <div>
                <label htmlFor="edit-company" className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  Company / Organization <span className="text-status-critical">*</span>
                </label>
                <div className="relative">
                  <FiBriefcase className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" size={16} />
                  <input
                    id="edit-company"
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => handleChange('company', e.target.value)}
                    placeholder="Enter company or plant name"
                    className="w-full rounded-xl border border-border bg-base py-2.5 pl-10 pr-3 text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20 sm:text-sm"
                  />
                </div>
              </div>

              {/* Role */}
              <div>
                <label htmlFor="edit-role" className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  System Role <span className="text-status-critical">*</span>
                </label>
                <div className="relative">
                  <FiShield className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" size={16} />
                  <select
                    id="edit-role"
                    value={formData.role}
                    onChange={(e) => handleChange('role', e.target.value)}
                    className="w-full rounded-xl border border-border bg-base py-2.5 pl-10 pr-8 text-xs text-ink-primary focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20 sm:text-sm appearance-none"
                  >
                    <option value="Maintenance Engineer">Maintenance Engineer</option>
                    <option value="Plant Manager">Plant Manager</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-between border-t border-border/60 pt-4 mt-6">
              <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                <FiLock size={13} className="text-accent-cyan" />
                Saves directly to user persistence registry
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="rounded-xl border border-border px-4 py-2.5 text-xs font-medium text-ink-secondary hover:bg-surface-light transition-all sm:text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-blue px-4 py-2.5 text-xs font-semibold text-base-900 shadow-glow transition-all active:scale-[0.99] sm:text-sm"
                >
                  <FiSave size={16} />
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* NOTIFICATION PREFERENCES SECTION */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-border pb-4 mb-5">
          <div>
            <h2 className="font-display text-base font-semibold text-ink-primary flex items-center gap-2">
              <FiBell className="text-accent-cyan" size={18} />
              Notification Preferences
            </h2>
            <p className="text-xs text-ink-secondary">
              Configure telemetry alert triggers, predictive warnings, and report delivery schedules
            </p>
          </div>

          {notifSavedSuccess && (
            <span className="flex items-center gap-1 text-[11px] font-semibold text-status-healthy animate-fade-up">
              <FiCheckCircle size={13} />
              Preferences saved
            </span>
          )}
        </div>

        <div className="divide-y divide-border/60">
          {/* Critical Alerts */}
          <div className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
            <div className="flex items-start gap-3.5 pr-4">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-status-critical/10 text-status-critical">
                <FiAlertCircle size={17} />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink-primary">Critical Alerts</p>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  Immediate alerts when motor telemetry breaches critical thresholds (e.g., Temp &gt; 85°C, Vibration &gt; 6.0 mm/s)
                </p>
              </div>
            </div>

            <label className="relative inline-flex cursor-pointer items-center shrink-0">
              <input
                type="checkbox"
                checked={notifications.criticalAlerts}
                onChange={() => handleToggleNotif('criticalAlerts')}
                className="peer sr-only"
              />
              <div className="h-6 w-11 rounded-full border border-border bg-base transition-colors peer-checked:bg-accent-cyan peer-checked:border-accent-cyan peer-focus:outline-none after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-ink-muted after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:bg-base-900" />
            </label>
          </div>

          {/* Predictive Failure Alerts */}
          <div className="flex items-center justify-between py-4">
            <div className="flex items-start gap-3.5 pr-4">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-status-warning/10 text-status-warning">
                <FiTrendingUp size={17} />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink-primary">Predictive Failure Alerts</p>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  Early warning notifications from ML models when Remaining Useful Life (RUL) drops below 14 days
                </p>
              </div>
            </div>

            <label className="relative inline-flex cursor-pointer items-center shrink-0">
              <input
                type="checkbox"
                checked={notifications.predictiveAlerts}
                onChange={() => handleToggleNotif('predictiveAlerts')}
                className="peer sr-only"
              />
              <div className="h-6 w-11 rounded-full border border-border bg-base transition-colors peer-checked:bg-accent-cyan peer-checked:border-accent-cyan peer-focus:outline-none after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-ink-muted after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:bg-base-900" />
            </label>
          </div>

          {/* Maintenance Reminders */}
          <div className="flex items-center justify-between py-4">
            <div className="flex items-start gap-3.5 pr-4">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-blue/10 text-accent-blue">
                <FiCalendar size={17} />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink-primary">Maintenance Reminders</p>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  Notifications for scheduled work order dispatches, technician assignments, and overdue tasks
                </p>
              </div>
            </div>

            <label className="relative inline-flex cursor-pointer items-center shrink-0">
              <input
                type="checkbox"
                checked={notifications.maintenanceReminders}
                onChange={() => handleToggleNotif('maintenanceReminders')}
                className="peer sr-only"
              />
              <div className="h-6 w-11 rounded-full border border-border bg-base transition-colors peer-checked:bg-accent-cyan peer-checked:border-accent-cyan peer-focus:outline-none after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-ink-muted after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:bg-base-900" />
            </label>
          </div>

          {/* Weekly Analytics Report */}
          <div className="flex items-center justify-between py-4 last:pb-0">
            <div className="flex items-start gap-3.5 pr-4">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-cyan/10 text-accent-cyan">
                <FiFileText size={17} />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink-primary">Weekly Analytics Report</p>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  Automated weekly email digest summarizing overall fleet health, RUL curves, and resolved work orders
                </p>
              </div>
            </div>

            <label className="relative inline-flex cursor-pointer items-center shrink-0">
              <input
                type="checkbox"
                checked={notifications.weeklyReport}
                onChange={() => handleToggleNotif('weeklyReport')}
                className="peer sr-only"
              />
              <div className="h-6 w-11 rounded-full border border-border bg-base transition-colors peer-checked:bg-accent-cyan peer-checked:border-accent-cyan peer-focus:outline-none after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-ink-muted after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:bg-base-900" />
            </label>
          </div>
        </div>
      </div>

      {/* SECURITY & AUTHENTICATION SECTION */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm space-y-6">
        <div className="border-b border-border pb-4">
          <h2 className="font-display text-base font-semibold text-ink-primary flex items-center gap-2">
            <FiShield className="text-accent-cyan" size={18} />
            Security & Authentication
          </h2>
          <p className="text-xs text-ink-secondary">
            Manage account password, view active session details, or sign out of your account
          </p>
        </div>

        {/* Change Password Form */}
        <div className="rounded-xl border border-border/80 bg-base/50 p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-ink-primary flex items-center gap-2">
            <FiKey className="text-accent-cyan" size={16} />
            Change Password
          </h3>
          <p className="mt-0.5 text-xs text-ink-secondary">Update your account login password</p>

          {passwordSuccess && (
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-status-healthy/30 bg-status-healthy/10 p-3 text-xs font-semibold text-status-healthy">
              <FiCheckCircle size={15} />
              <span>Password updated successfully!</span>
            </div>
          )}

          {passwordError && (
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-status-critical/30 bg-status-critical/10 p-3 text-xs font-semibold text-status-critical">
              <FiAlertCircle size={15} />
              <span>{passwordError}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} className="mt-4 space-y-3.5">
            <div>
              <label htmlFor="current-pass" className="mb-1 block text-xs font-medium text-ink-secondary">
                Current Password
              </label>
              <div className="relative">
                <FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" size={15} />
                <input
                  id="current-pass"
                  type={showPassword ? 'text' : 'password'}
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-border bg-surface py-2 pl-9 pr-9 text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary"
                >
                  {showPassword ? <FiEyeOff size={14} /> : <FiEye size={14} />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="new-pass" className="mb-1 block text-xs font-medium text-ink-secondary">
                  New Password
                </label>
                <div className="relative">
                  <FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" size={15} />
                  <input
                    id="new-pass"
                    type={showPassword ? 'text' : 'password'}
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-border bg-surface py-2 pl-9 pr-3 text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="confirm-pass" className="mb-1 block text-xs font-medium text-ink-secondary">
                  Confirm New Password
                </label>
                <div className="relative">
                  <FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" size={15} />
                  <input
                    id="confirm-pass"
                    type={showPassword ? 'text' : 'password'}
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-border bg-surface py-2 pl-9 pr-3 text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl border border-accent-cyan/30 bg-accent-cyan/10 px-4 py-2 text-xs font-semibold text-accent-cyan hover:bg-accent-cyan/20 transition-all"
            >
              <FiSave size={14} />
              Update Password
            </button>
          </form>
        </div>

        {/* Active Session Info */}
        <div className="rounded-xl border border-border/80 bg-base/50 p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-accent-cyan/10 text-accent-cyan shrink-0">
              <FiMonitor size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold text-ink-primary">Active Web Session</p>
                <span className="inline-flex items-center gap-1 rounded bg-status-healthy/10 px-2 py-0.5 text-[10px] font-semibold text-status-healthy border border-status-healthy/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-status-healthy animate-pulse-dot" />
                  Active Now
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                Authenticated session token for <strong className="text-ink-secondary">{user.email}</strong>
              </p>
              <p className="mt-0.5 text-[10px] font-mono text-ink-muted">Session started: {user.loginAt}</p>
            </div>
          </div>
        </div>

        {/* Sign Out Card */}
        <div className="rounded-xl border border-status-critical/20 bg-status-critical/5 p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-ink-primary">Sign Out of MotorGuard AI</p>
            <p className="mt-0.5 text-[11px] text-ink-secondary">
              End your active session on this device. Your registered account details will remain saved.
            </p>
          </div>

          <button
            onClick={handleSignOut}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-status-critical/30 bg-status-critical/10 px-4 py-2 text-xs font-semibold text-status-critical transition-all hover:bg-status-critical hover:text-white shrink-0"
          >
            <FiLogOut size={15} />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  )
}
