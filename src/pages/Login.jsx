import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FiCpu,
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiUserCheck,
  FiShield,
  FiActivity,
  FiArrowRight,
  FiAlertCircle,
  FiX,
  FiCheckCircle,
  FiPlay,
} from 'react-icons/fi'
import { loginUser, loginAsDemoUser } from '../utils/auth.js'

const ROLES = [
  { id: 'engineer', label: 'Maintenance Engineer', icon: FiUserCheck, desc: 'Monitoring & maintenance' },
  { id: 'admin', label: 'Admin', icon: FiShield, desc: 'Full system management' },
]

export default function Login() {
  const navigate = useNavigate()
  const [role, setRole] = useState('engineer')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState({})
  
  // Forgot password modal state
  const [forgotModalOpen, setForgotModalOpen] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotSubmitted, setForgotSubmitted] = useState(false)

  const validateForm = () => {
    const newErrors = {}
    if (!email.trim()) {
      newErrors.email = 'Email address is required'
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email address'
    }

    if (!password) {
      newErrors.password = 'Password is required'
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validateForm()) return

    setSubmitting(true)
    loginUser({ email, password, role })
    setTimeout(() => {
      navigate('/dashboard')
    }, 300)
  }

  const handleContinueAsDemo = () => {
    loginAsDemoUser()
    navigate('/dashboard')
  }

  const handleForgotSubmit = (e) => {
    e.preventDefault()
    if (!forgotEmail.trim() || !/\S+@\S+\.\S+/.test(forgotEmail)) {
      return
    }
    setForgotSubmitted(true)
  }

  return (
    <div className="relative flex min-h-screen items-stretch overflow-hidden bg-base text-ink-primary">
      {/* Ambient background grid */}
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_0%,transparent_75%)]" />

      {/* LEFT — Brand / Visual trace panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden border-r border-border bg-surface/40 px-14 py-12 lg:flex">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-accent-blue/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-10 h-80 w-80 rounded-full bg-accent-cyan/10 blur-3xl" />

        <Link to="/" className="relative z-10 flex items-center gap-3 group w-fit">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-accent-cyan to-accent-blue text-base-900 shadow-glow transition-transform group-hover:scale-105">
            <FiCpu size={22} />
          </div>
          <div className="leading-tight">
            <p className="font-display text-lg font-semibold tracking-wide text-ink-primary">
              MotorGuard <span className="text-accent-cyan">AI</span>
            </p>
            <p className="text-[11px] uppercase tracking-[0.2em] text-ink-muted">Industrial Systems</p>
          </div>
        </Link>

        <div className="relative z-10 max-w-md">
          <h1 className="font-display text-4xl font-semibold leading-tight text-ink-primary">
            AI-Powered Predictive
            <br />
            Maintenance Platform
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
            Continuous vibration, thermal and load analysis across your industrial motor fleet — flagging failures before they cause unexpected downtime.
          </p>

          {/* Live signal trace */}
          <div className="relative mt-10 rounded-xl border border-border bg-surface/70 p-4 shadow-card">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-medium text-ink-secondary">
                <FiActivity size={13} className="text-accent-cyan" />
                Live Telemetry Trace — Motor #M-108
              </span>
              <span className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-status-healthy">
                <span className="h-1.5 w-1.5 rounded-full bg-status-healthy animate-pulse-dot" />
                Live
              </span>
            </div>
            <svg viewBox="0 0 400 70" className="h-16 w-full" preserveAspectRatio="none">
              <path
                d="M0,35 L20,35 L28,10 L36,58 L44,18 L52,50 L60,35 L100,35 L108,12 L116,56 L124,20 L132,48 L140,35 L180,35 L188,10 L196,58 L204,18 L212,50 L220,35 L260,35 L268,12 L276,56 L284,20 L292,48 L300,35 L340,35 L348,10 L356,58 L364,18 L372,50 L380,35 L400,35"
                fill="none"
                stroke="#22D3EE"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1000"
                className="animate-trace"
                opacity="0.85"
              />
            </svg>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3">
            {[
              ['99.4%', 'Prediction accuracy'],
              ['4,300+', 'Monitored motors'],
              ['<2min', 'Alert response'],
            ].map(([stat, label]) => (
              <div key={label} className="rounded-lg border border-border bg-surface/60 px-3 py-3">
                <p className="font-mono text-lg font-semibold text-ink-primary">{stat}</p>
                <p className="mt-1 text-[11px] leading-tight text-ink-muted">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-ink-muted">
          © {new Date().getFullYear()} MotorGuard AI. Built for industrial reliability teams.
        </p>
      </div>

      {/* RIGHT — Login Form */}
      <div className="relative z-10 flex w-full flex-1 items-center justify-center px-6 py-12 sm:px-10 lg:w-1/2">
        <div className="w-full max-w-sm animate-fade-up">
          {/* Mobile brand header */}
          <Link to="/" className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-accent-cyan to-accent-blue text-base-900">
              <FiCpu size={20} />
            </div>
            <div className="leading-tight">
              <p className="font-display text-base font-semibold text-ink-primary">
                MotorGuard <span className="text-accent-cyan">AI</span>
              </p>
              <p className="text-[10px] uppercase tracking-widest text-ink-muted">Predictive Maintenance</p>
            </div>
          </Link>

          <h2 className="font-display text-2xl font-semibold text-ink-primary">Sign in to MotorGuard AI</h2>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Enter your engineer credentials to access the monitoring console.
          </p>

          {/* Role selector */}
          <div className="mt-6">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-ink-muted">Select Role</p>
            <div className="grid grid-cols-2 gap-3">
              {ROLES.map(({ id, label, icon: Icon, desc }) => {
                const active = role === id
                return (
                  <button
                    type="button"
                    key={id}
                    onClick={() => setRole(id)}
                    className={`flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-all ${
                      active
                        ? 'border-accent-cyan/50 bg-accent-cyan/10 shadow-[0_0_0_1px_rgba(34,211,238,0.25)]'
                        : 'border-border bg-surface hover:border-border-light'
                    }`}
                  >
                    <Icon size={16} className={active ? 'text-accent-cyan' : 'text-ink-muted'} />
                    <span className={`text-xs font-semibold ${active ? 'text-ink-primary' : 'text-ink-secondary'}`}>
                      {label}
                    </span>
                    <span className="text-[10px] text-ink-muted leading-tight">{desc}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-ink-secondary">
                Company Email
              </label>
              <div className="relative">
                <FiMail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" size={16} />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (errors.email) setErrors({ ...errors, email: null })
                  }}
                  placeholder="engineer@plant.com"
                  className={`w-full rounded-lg border bg-surface py-2.5 pl-10 pr-3 text-sm text-ink-primary placeholder:text-ink-muted transition-colors focus:outline-none focus:ring-2 ${
                    errors.email
                      ? 'border-status-critical focus:border-status-critical focus:ring-status-critical/20'
                      : 'border-border focus:border-accent-cyan/50 focus:ring-accent-cyan/20'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-status-critical">
                  <FiAlertCircle size={13} />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className="block text-xs font-medium text-ink-secondary">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotModalOpen(true)
                    setForgotSubmitted(false)
                    setForgotEmail(email)
                  }}
                  className="text-xs font-medium text-accent-cyan hover:text-accent-cyan/80 transition-colors"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" size={16} />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (errors.password) setErrors({ ...errors, password: null })
                  }}
                  placeholder="••••••••"
                  className={`w-full rounded-lg border bg-surface py-2.5 pl-10 pr-10 text-sm text-ink-primary placeholder:text-ink-muted transition-colors focus:outline-none focus:ring-2 ${
                    errors.password
                      ? 'border-status-critical focus:border-status-critical focus:ring-status-critical/20'
                      : 'border-border focus:border-accent-cyan/50 focus:ring-accent-cyan/20'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-secondary"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-status-critical">
                  <FiAlertCircle size={13} />
                  <span>{errors.password}</span>
                </p>
              )}
            </div>

            {/* Remember me */}
            <label className="flex items-center gap-2.5 text-xs text-ink-secondary">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded border-border bg-surface text-accent-cyan accent-accent-cyan focus:ring-accent-cyan/30"
              />
              Remember me on this device
            </label>

            {/* Login Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="group flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-accent-cyan to-accent-blue px-4 py-2.5 text-sm font-semibold text-base-900 shadow-glow transition-all active:scale-[0.99] disabled:opacity-70"
            >
              {submitting ? 'Authenticating…' : 'Sign In'}
              {!submitting && <FiArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />}
            </button>
          </form>

          {/* Continue as Demo Button */}
          <div className="mt-4">
            <button
              type="button"
              onClick={handleContinueAsDemo}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-accent-cyan/30 bg-accent-cyan/10 px-4 py-2.5 text-sm font-semibold text-accent-cyan hover:bg-accent-cyan/20 transition-all"
            >
              <FiPlay size={15} className="fill-accent-cyan" />
              Continue as Demo User
            </button>
          </div>

          {/* Registration link */}
          <div className="mt-6 text-center text-xs text-ink-muted border-t border-border/60 pt-4">
            Don't have an engineer account yet?{' '}
            <Link to="/register" className="font-semibold text-accent-cyan hover:underline">
              Create account
            </Link>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-fade-up">
          <div className="relative w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-glow">
            <button
              onClick={() => setForgotModalOpen(false)}
              className="absolute right-4 top-4 text-ink-muted hover:text-ink-primary"
            >
              <FiX size={20} />
            </button>

            {!forgotSubmitted ? (
              <>
                <h3 className="font-display text-lg font-semibold text-ink-primary">Reset Password</h3>
                <p className="mt-1 text-xs text-ink-secondary">
                  Enter your company email and we'll send instructions to reset your account password.
                </p>
                <form onSubmit={handleForgotSubmit} className="mt-4 space-y-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-ink-secondary">Company Email</label>
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="engineer@company.com"
                      className="w-full rounded-lg border border-border bg-base py-2.5 px-3 text-sm text-ink-primary focus:border-accent-cyan/50 focus:outline-none focus:ring-2 focus:ring-accent-cyan/20"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-gradient-to-r from-accent-cyan to-accent-blue py-2.5 text-sm font-semibold text-base-900 shadow-glow"
                  >
                    Send Reset Link
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center py-4">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-status-healthy/10 text-status-healthy">
                  <FiCheckCircle size={24} />
                </div>
                <h3 className="font-display text-lg font-semibold text-ink-primary">Reset Link Sent</h3>
                <p className="mt-1 text-xs text-ink-secondary">
                  We've sent password reset instructions to <span className="text-ink-primary font-medium">{forgotEmail}</span>. Please check your inbox.
                </p>
                <button
                  onClick={() => setForgotModalOpen(false)}
                  className="mt-5 rounded-lg border border-border bg-surface-light px-5 py-2 text-xs font-semibold text-ink-primary hover:bg-surface-lighter"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
