import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FiCpu,
  FiMail,
  FiLock,
  FiUser,
  FiBriefcase,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiCheckCircle,
  FiAlertCircle,
  FiArrowLeft,
} from 'react-icons/fi'
import { registerUser } from '../utils/auth.js'

const ROLE_OPTIONS = [
  { id: 'Admin', label: 'Admin', desc: 'Full fleet & user management' },
  { id: 'Maintenance Engineer', label: 'Maintenance Engineer', desc: 'Telemetry & work order execution' },
  { id: 'Plant Manager', label: 'Plant Manager', desc: 'Operations oversight & analytics' },
]

export default function Register() {
  const navigate = useNavigate()
  const [role, setRole] = useState('Maintenance Engineer')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [agreed, setAgreed] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState({})

  const validateForm = () => {
    const newErrors = {}

    if (!name.trim()) {
      newErrors.name = 'Full name is required'
    }

    if (!email.trim()) {
      newErrors.email = 'Email address is required'
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email address'
    }

    if (!company.trim()) {
      newErrors.company = 'Company name is required'
    }

    if (!password) {
      newErrors.password = 'Password is required'
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password'
    } else if (confirmPassword !== password) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    if (!agreed) {
      newErrors.agreed = 'You must agree to the terms to register'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validateForm()) return

    setSubmitting(true)
    registerUser({ name, email, company, role, password })
    setTimeout(() => {
      navigate('/dashboard')
    }, 300)
  }

  return (
    <div className="relative flex min-h-screen items-stretch overflow-hidden bg-base text-ink-primary">
      {/* Background ambient grid */}
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_0%,transparent_75%)]" />

      {/* LEFT — Industrial Value Panel */}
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
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-cyan/30 bg-accent-cyan/10 px-3 py-1 text-xs font-semibold text-accent-cyan mb-4">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-cyan animate-pulse-dot" />
            Industrial Onboarding
          </span>
          <h1 className="font-display text-3xl font-bold leading-tight text-ink-primary sm:text-4xl">
            Protect Your Plant Machinery with AI Intelligence
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
            Provision your account to access continuous motor telemetry, AI failure predictions, and automated maintenance workflows.
          </p>

          <div className="mt-8 space-y-3.5 border-t border-border/60 pt-6">
            {[
              'Sub-second telemetry processing across 5 sensor channels',
              'AI Remaining Useful Life (RUL) estimation algorithms',
              'Role-tailored access for Admin, Maintenance Engineers & Managers',
            ].map((text, idx) => (
              <div key={idx} className="flex items-center gap-3 text-xs text-ink-secondary">
                <FiCheckCircle size={15} className="text-accent-cyan shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-ink-muted">
          © {new Date().getFullYear()} MotorGuard AI. Industrial Reliability Platform.
        </p>
      </div>

      {/* RIGHT — Registration Form */}
      <div className="relative z-10 flex w-full flex-1 items-center justify-center px-6 py-10 sm:px-10 lg:w-1/2 overflow-y-auto">
        <div className="w-full max-w-md my-auto animate-fade-up">
          {/* Mobile brand header */}
          <Link to="/" className="mb-6 flex items-center gap-3 lg:hidden">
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

          <h2 className="font-display text-2xl font-semibold text-ink-primary">Create your account</h2>
          <p className="mt-1 text-xs text-ink-secondary">
            Register to monitor industrial motors and manage predictive maintenance.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5" noValidate>
            {/* Full Name */}
            <div>
              <label htmlFor="name" className="mb-1 block text-xs font-medium text-ink-secondary">
                Full Name <span className="text-status-critical">*</span>
              </label>
              <div className="relative">
                <FiUser className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" size={16} />
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    if (errors.name) setErrors({ ...errors, name: null })
                  }}
                  placeholder="Rahul Kulkarni"
                  className={`w-full rounded-lg border bg-surface py-2 pl-10 pr-3 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none focus:ring-2 ${
                    errors.name
                      ? 'border-status-critical focus:border-status-critical focus:ring-status-critical/20'
                      : 'border-border focus:border-accent-cyan/50 focus:ring-accent-cyan/20'
                  }`}
                />
              </div>
              {errors.name && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-status-critical">
                  <FiAlertCircle size={12} />
                  <span>{errors.name}</span>
                </p>
              )}
            </div>

            {/* Email & Company Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Email */}
              <div>
                <label htmlFor="email" className="mb-1 block text-xs font-medium text-ink-secondary">
                  Email <span className="text-status-critical">*</span>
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
                    className={`w-full rounded-lg border bg-surface py-2 pl-10 pr-3 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none focus:ring-2 ${
                      errors.email
                        ? 'border-status-critical focus:border-status-critical focus:ring-status-critical/20'
                        : 'border-border focus:border-accent-cyan/50 focus:ring-accent-cyan/20'
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-status-critical">
                    <FiAlertCircle size={12} />
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>

              {/* Company */}
              <div>
                <label htmlFor="company" className="mb-1 block text-xs font-medium text-ink-secondary">
                  Company <span className="text-status-critical">*</span>
                </label>
                <div className="relative">
                  <FiBriefcase className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" size={16} />
                  <input
                    id="company"
                    type="text"
                    value={company}
                    onChange={(e) => {
                      setCompany(e.target.value)
                      if (errors.company) setErrors({ ...errors, company: null })
                    }}
                    placeholder="Apex Industries"
                    className={`w-full rounded-lg border bg-surface py-2 pl-10 pr-3 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none focus:ring-2 ${
                      errors.company
                        ? 'border-status-critical focus:border-status-critical focus:ring-status-critical/20'
                        : 'border-border focus:border-accent-cyan/50 focus:ring-accent-cyan/20'
                    }`}
                  />
                </div>
                {errors.company && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-status-critical">
                    <FiAlertCircle size={12} />
                    <span>{errors.company}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Role Selection */}
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Select Role <span className="text-status-critical">*</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {ROLE_OPTIONS.map(({ id, label }) => {
                  const active = role === id
                  return (
                    <button
                      type="button"
                      key={id}
                      onClick={() => setRole(id)}
                      className={`flex flex-col items-center justify-center rounded-lg border p-2.5 text-center transition-all ${
                        active
                          ? 'border-accent-cyan/60 bg-accent-cyan/10 text-accent-cyan shadow-[0_0_0_1px_rgba(34,211,238,0.25)]'
                          : 'border-border bg-surface text-ink-secondary hover:border-border-light hover:text-ink-primary'
                      }`}
                    >
                      <span className="text-xs font-semibold leading-tight">{label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Password & Confirm Password Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Password */}
              <div>
                <label htmlFor="password" className="mb-1 block text-xs font-medium text-ink-secondary">
                  Password <span className="text-status-critical">*</span>
                </label>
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
                    className={`w-full rounded-lg border bg-surface py-2 pl-10 pr-9 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none focus:ring-2 ${
                      errors.password
                        ? 'border-status-critical focus:border-status-critical focus:ring-status-critical/20'
                        : 'border-border focus:border-accent-cyan/50 focus:ring-accent-cyan/20'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-secondary"
                  >
                    {showPassword ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-status-critical">
                    <FiAlertCircle size={12} />
                    <span>{errors.password}</span>
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="confirmPassword" className="mb-1 block text-xs font-medium text-ink-secondary">
                  Confirm Password <span className="text-status-critical">*</span>
                </label>
                <div className="relative">
                  <FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" size={16} />
                  <input
                    id="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value)
                      if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: null })
                    }}
                    placeholder="••••••••"
                    className={`w-full rounded-lg border bg-surface py-2 pl-10 pr-3 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none focus:ring-2 ${
                      errors.confirmPassword
                        ? 'border-status-critical focus:border-status-critical focus:ring-status-critical/20'
                        : 'border-border focus:border-accent-cyan/50 focus:ring-accent-cyan/20'
                    }`}
                  />
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-status-critical">
                    <FiAlertCircle size={12} />
                    <span>{errors.confirmPassword}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Terms checkbox */}
            <div>
              <label className="flex items-center gap-2.5 text-xs text-ink-secondary">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => {
                    setAgreed(e.target.checked)
                    if (errors.agreed) setErrors({ ...errors, agreed: null })
                  }}
                  className="h-4 w-4 rounded border-border bg-surface text-accent-cyan accent-accent-cyan focus:ring-accent-cyan/30"
                />
                I agree to the Industrial Security & Maintenance Policy
              </label>
              {errors.agreed && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-status-critical">
                  <FiAlertCircle size={12} />
                  <span>{errors.agreed}</span>
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="submit"
                disabled={submitting}
                className="group flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-accent-cyan to-accent-blue px-4 py-2.5 text-sm font-semibold text-base-900 shadow-glow transition-all active:scale-[0.99] disabled:opacity-70"
              >
                {submitting ? 'Creating Account…' : 'Create Account'}
                {!submitting && <FiArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />}
              </button>

              <Link
                to="/login"
                className="flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-ink-primary hover:border-border-light hover:bg-surface-light transition-all"
              >
                <FiArrowLeft size={16} />
                Back to Login
              </Link>
            </div>
          </form>

          {/* Footer note */}
          <div className="mt-6 text-center text-xs text-ink-muted border-t border-border/60 pt-4">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-accent-cyan hover:underline">
              Sign in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
