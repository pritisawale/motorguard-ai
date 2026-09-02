import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FiCpu,
  FiActivity,
  FiShield,
  FiBell,
  FiTool,
  FiTrendingUp,
  FiArrowRight,
  FiCheckCircle,
  FiMenu,
  FiX,
  FiZap,
  FiPlay,
  FiLayers,
  FiLock,
} from 'react-icons/fi'

const FEATURES = [
  {
    icon: FiActivity,
    title: 'Real-Time Motor Monitoring',
    desc: 'Continuous 24/7 telemetry tracking of temperature, vibration, load, voltage, and current across all plant floors.',
    badge: 'Telemetry',
  },
  {
    icon: FiCpu,
    title: 'AI Failure Prediction',
    desc: 'Machine learning models analyze micro-vibrations and thermal shifts to predict bearing wear and winding faults weeks in advance.',
    badge: 'AI Core',
  },
  {
    icon: FiShield,
    title: 'Motor Health Score',
    desc: 'Algorithmic 0–100% health indices calculated per motor to instantly identify at-risk equipment across your fleet.',
    badge: 'Diagnostics',
  },
  {
    icon: FiBell,
    title: 'Smart Alerts',
    desc: 'Automated real-time notifications sent to maintenance teams via email, SMS, and dashboard before threshold breaches occur.',
    badge: 'Automation',
  },
  {
    icon: FiTool,
    title: 'Predictive Maintenance',
    desc: 'Transition from reactive emergency repairs to optimized, scheduled maintenance windows that minimize downtime cost.',
    badge: 'Operations',
  },
  {
    icon: FiTrendingUp,
    title: 'Data Analytics',
    desc: 'Historical telemetry trends, operational benchmark reports, and exportable fleet health metrics for plant engineering.',
    badge: 'Analytics',
  },
]

const STEPS = [
  {
    step: '01',
    title: 'Collect Sensor Data',
    desc: 'IoT sensors stream temperature, 3-axis vibration, RPM, voltage, and current readouts directly into the MotorGuard telemetry pipeline.',
  },
  {
    step: '02',
    title: 'Analyze Motor Behavior',
    desc: 'Advanced signal processing and frequency-domain analysis establish baseline acoustic and thermal behavior profiles for every motor asset.',
  },
  {
    step: '03',
    title: 'Detect Anomalies',
    desc: 'Neural network models detect subtle harmonic distortions, thermal spikes, and bearing friction irregularities in real time.',
  },
  {
    step: '04',
    title: 'Predict Failure Risk',
    desc: 'AI calculates failure probability metrics and estimates Remaining Useful Life (RUL) to prioritize intervention urgency.',
  },
  {
    step: '05',
    title: 'Schedule Maintenance',
    desc: 'Automated work orders and maintenance alerts notify plant technicians to perform targeted servicing before failure occurs.',
  },
]

export default function Landing() {
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-base text-ink-primary selection:bg-accent-cyan/25 selection:text-white">
      {/* Background ambient pattern */}
      <div className="pointer-events-none fixed inset-0 bg-grid-pattern bg-[size:44px_44px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_80%)]" />

      {/* 1. NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-border/80 bg-base/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent-cyan to-accent-blue text-base-900 shadow-glow transition-transform group-hover:scale-105">
              <FiCpu size={22} />
            </div>
            <div className="leading-tight">
              <span className="font-display text-lg font-bold tracking-wide text-ink-primary">
                MotorGuard <span className="text-accent-cyan">AI</span>
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-ink-muted">Predictive Maintenance</span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#hero" className="text-sm font-medium text-ink-secondary transition-colors hover:text-accent-cyan">
              Home
            </a>
            <a href="#features" className="text-sm font-medium text-ink-secondary transition-colors hover:text-accent-cyan">
              Features
            </a>
            <a href="#how-it-works" className="text-sm font-medium text-ink-secondary transition-colors hover:text-accent-cyan">
              How It Works
            </a>
            <a href="#about" className="text-sm font-medium text-ink-secondary transition-colors hover:text-accent-cyan">
              About
            </a>
          </nav>

          {/* Action CTAs */}
          <div className="hidden items-center gap-3.5 md:flex">
            <Link
              to="/login"
              className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-ink-primary transition-all hover:border-border-light hover:bg-surface-light"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-accent-cyan to-accent-blue px-4 py-2 text-sm font-semibold text-base-900 shadow-glow transition-transform active:scale-[0.98] hover:opacity-95"
            >
              Get Started
              <FiArrowRight size={16} />
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-border text-ink-secondary hover:bg-surface-light hover:text-ink-primary md:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="border-b border-border bg-surface px-6 py-5 md:hidden">
            <nav className="flex flex-col space-y-4">
              <a
                href="#hero"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-ink-secondary hover:text-accent-cyan"
              >
                Home
              </a>
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-ink-secondary hover:text-accent-cyan"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-ink-secondary hover:text-accent-cyan"
              >
                How It Works
              </a>
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-ink-secondary hover:text-accent-cyan"
              >
                About
              </a>
              <div className="pt-2 flex flex-col gap-3">
                <Link
                  to="/login"
                  className="w-full text-center rounded-lg border border-border bg-surface-light py-2 text-sm font-medium text-ink-primary"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="w-full text-center rounded-lg bg-gradient-to-r from-accent-cyan to-accent-blue py-2 text-sm font-semibold text-base-900"
                >
                  Get Started
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="relative z-10">
        {/* 2. HERO SECTION */}
        <section id="hero" className="relative pt-12 pb-20 sm:pt-20 sm:pb-28 lg:pt-24 lg:pb-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
              {/* Left text column */}
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-accent-cyan/30 bg-accent-cyan/10 px-3.5 py-1.5 text-xs font-semibold text-accent-cyan shadow-[0_0_15px_rgba(34,211,238,0.15)]">
                  <span className="h-2 w-2 rounded-full bg-accent-cyan animate-pulse-dot" />
                  Industrial AI Motor Intelligence
                </div>

                <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-ink-primary sm:text-5xl lg:text-6xl leading-[1.12]">
                  Predict Motor Failures <br className="hidden sm:inline" />
                  <span className="bg-gradient-to-r from-accent-cyan via-sky-400 to-accent-blue bg-clip-text text-transparent">
                    Before They Happen
                  </span>
                </h1>

                <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
                  MotorGuard AI continuously monitors industrial motor sensor data — analyzing temperature, vibration, RPM, voltage, and current to detect abnormal behavior and prevent unexpected production line failures.
                </p>

                {/* Tagline callout */}
                <p className="mt-3 text-xs font-semibold tracking-wider uppercase text-accent-cyan/90">
                  Tagline: "Predict failures before they stop production."
                </p>

                {/* CTAs */}
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    to="/register"
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-blue px-6 py-3.5 text-sm font-semibold text-base-900 shadow-glow transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Get Started
                    <FiArrowRight size={18} />
                  </Link>
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="flex items-center gap-2 rounded-xl border border-border bg-surface px-6 py-3.5 text-sm font-semibold text-ink-primary transition-all hover:border-border-light hover:bg-surface-light"
                  >
                    <FiPlay size={16} className="text-accent-cyan fill-accent-cyan/20" />
                    View Demo Console
                  </button>
                </div>

                {/* Key stats row */}
                <div className="mt-12 grid grid-cols-3 gap-4 border-t border-border/60 pt-8 max-w-lg">
                  <div>
                    <p className="font-mono text-2xl font-bold text-ink-primary">99.4%</p>
                    <p className="mt-1 text-xs text-ink-muted">Prediction Accuracy</p>
                  </div>
                  <div>
                    <p className="font-mono text-2xl font-bold text-ink-primary">5 Sensor</p>
                    <p className="mt-1 text-xs text-ink-muted">Telemetry Channels</p>
                  </div>
                  <div>
                    <p className="font-mono text-2xl font-bold text-ink-primary">Zero</p>
                    <p className="mt-1 text-xs text-ink-muted">Unplanned Downtime</p>
                  </div>
                </div>
              </div>

              {/* Right Visual Console */}
              <div className="lg:col-span-5">
                <div className="relative overflow-hidden rounded-2xl border border-border bg-surface/90 p-5 sm:p-6 shadow-glow backdrop-blur-md">
                  {/* Console Header */}
                  <div className="flex items-center justify-between border-b border-border pb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-lighter text-accent-cyan ring-1 ring-border">
                        <FiActivity size={18} />
                      </div>
                      <div>
                        <h2 className="font-display text-sm font-semibold text-ink-primary">Motor #M-402 (Main Drive)</h2>
                        <p className="text-[11px] text-ink-muted">Zone B • Assembly Line 3</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-status-healthy/30 bg-status-healthy/10 px-2.5 py-1 text-xs font-semibold text-status-healthy">
                      <span className="h-1.5 w-1.5 rounded-full bg-status-healthy animate-pulse-dot" />
                      98.4% Health
                    </span>
                  </div>

                  {/* Telemetry Grid */}
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-border bg-base/60 p-3.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">Temperature</span>
                      <div className="mt-1 flex items-baseline justify-between">
                        <span className="font-mono text-xl font-bold text-ink-primary">64.2 °C</span>
                        <span className="text-[10px] text-status-healthy font-medium">Optimal</span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border bg-base/60 p-3.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">Vibration</span>
                      <div className="mt-1 flex items-baseline justify-between">
                        <span className="font-mono text-xl font-bold text-ink-primary">1.8 mm/s</span>
                        <span className="text-[10px] text-status-healthy font-medium">Normal</span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border bg-base/60 p-3.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">Speed</span>
                      <div className="mt-1 flex items-baseline justify-between">
                        <span className="font-mono text-xl font-bold text-ink-primary">1,780 RPM</span>
                        <span className="text-[10px] text-ink-secondary font-medium">Nominal</span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border bg-base/60 p-3.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">Power Load</span>
                      <div className="mt-1 flex items-baseline justify-between">
                        <span className="font-mono text-xl font-bold text-ink-primary">415V / 24.5A</span>
                        <span className="text-[10px] text-status-healthy font-medium">Balanced</span>
                      </div>
                    </div>
                  </div>

                  {/* Live SVG Signal Trace */}
                  <div className="mt-5 rounded-xl border border-border bg-base/80 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-ink-secondary">Vibration Frequency Analysis (3-Axis)</span>
                      <span className="text-[10px] font-mono text-accent-cyan">AI Filter: Normal</span>
                    </div>
                    <div className="relative h-20 w-full overflow-hidden rounded-lg bg-base">
                      <svg viewBox="0 0 400 80" className="h-full w-full" preserveAspectRatio="none">
                        <path
                          d="M0,40 Q20,10 40,40 T80,40 T120,15 T160,65 T200,40 T240,20 T280,55 T320,40 T360,30 T400,40"
                          fill="none"
                          stroke="#22D3EE"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                        <path
                          d="M0,40 Q20,25 40,40 T80,40 T120,30 T160,50 T200,40 T240,32 T280,45 T320,40 T360,35 T400,40"
                          fill="none"
                          stroke="#3B82F6"
                          strokeWidth="1.5"
                          strokeDasharray="4 4"
                          opacity="0.7"
                        />
                      </svg>
                      <div className="absolute right-2 top-2 rounded bg-surface/90 px-2 py-0.5 text-[9px] font-mono text-status-healthy border border-status-healthy/30">
                        RUL: 340 Days
                      </div>
                    </div>
                  </div>

                  {/* Footer status notice */}
                  <div className="mt-4 flex items-center justify-between text-xs text-ink-muted">
                    <span className="flex items-center gap-1.5">
                      <FiZap size={13} className="text-accent-cyan" />
                      Live Stream Active
                    </span>
                    <span>Last updated: 1s ago</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. FEATURES SECTION */}
        <section id="features" className="relative border-t border-border/80 bg-surface/40 py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <span className="text-xs font-semibold uppercase tracking-widest text-accent-cyan">Comprehensive Suite</span>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl">
                Industrial Intelligence for Heavy Machinery
              </h2>
              <p className="mt-4 text-base text-ink-secondary">
                MotorGuard AI combines multi-channel telemetry sensors with advanced machine learning algorithms to keep your motor fleet operating at peak efficiency.
              </p>
            </div>

            {/* 6 Feature Cards */}
            <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, desc, badge }) => (
                <div
                  key={title}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-card transition-all duration-300 hover:border-accent-cyan/40 hover:-translate-y-1 hover:shadow-glow"
                >
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-accent-cyan to-accent-blue opacity-0 transition-opacity group-hover:opacity-100" />
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-accent-cyan/20 bg-accent-cyan/10 text-accent-cyan">
                        <Icon size={22} />
                      </div>
                      <span className="rounded-full border border-border bg-surface-light px-2.5 py-1 text-[10px] font-semibold text-ink-muted uppercase tracking-wider">
                        {badge}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-lg font-semibold text-ink-primary group-hover:text-accent-cyan transition-colors">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{desc}</p>
                  </div>

                  <div className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-accent-cyan opacity-90 group-hover:translate-x-1 transition-transform">
                    Learn capability <FiArrowRight size={14} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. HOW IT WORKS SECTION */}
        <section id="how-it-works" className="relative py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <span className="text-xs font-semibold uppercase tracking-widest text-accent-cyan">System Architecture</span>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl">
                How MotorGuard AI Protects Your Plant
              </h2>
              <p className="mt-4 text-base text-ink-secondary">
                From raw physical sensor telemetry to automated maintenance work orders — five steps to zero unplanned downtime.
              </p>
            </div>

            {/* 5 Steps Grid */}
            <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-5">
              {STEPS.map(({ step, title, desc }, idx) => (
                <div
                  key={step}
                  className="relative flex flex-col justify-between rounded-2xl border border-border bg-surface/80 p-5 shadow-card transition-all hover:border-border-light"
                >
                  {/* Step Connector Line for Desktop */}
                  {idx < STEPS.length - 1 && (
                    <div className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-border-light">
                      <FiArrowRight size={18} />
                    </div>
                  )}

                  <div>
                    <span className="font-mono text-3xl font-extrabold text-accent-cyan/40">{step}</span>
                    <h3 className="mt-3 font-display text-base font-semibold text-ink-primary">{title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-ink-secondary">{desc}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border/50 flex items-center gap-1.5 text-[11px] text-ink-muted">
                    <FiCheckCircle size={12} className="text-accent-cyan" />
                    Automated Step
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ABOUT / RELIABILITY SECTION */}
        <section id="about" className="relative border-t border-border/80 bg-surface/30 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-accent-cyan">About MotorGuard AI</span>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl">
                  Engineered for Industrial Reliability & Peak Maintenance Efficiency
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-ink-secondary sm:text-base">
                  Unplanned motor failure is the single largest cause of unscheduled downtime in heavy manufacturing. MotorGuard AI bridges the gap between raw IoT sensor signals and operational intelligence.
                </p>

                <div className="mt-8 space-y-4">
                  {[
                    'Sub-second telemetry ingestion for 3-phase AC induction motors, DC drives, and high-voltage units.',
                    'Predictive failure horizon up to 30 days before critical mechanical or electrical breakdown.',
                    'Seamless role-based monitoring tailored for Company Engineers and Plant Administrators.',
                  ].map((text, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-cyan/10 text-accent-cyan">
                        <FiCheckCircle size={15} />
                      </div>
                      <p className="text-xs sm:text-sm text-ink-secondary">{text}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl border border-border bg-base/60 p-4">
                    <FiLayers className="text-accent-cyan mb-2" size={24} />
                    <p className="font-mono text-2xl font-bold text-ink-primary">4,300+</p>
                    <p className="mt-1 text-xs text-ink-muted">Motors Monitored Active</p>
                  </div>
                  <div className="rounded-xl border border-border bg-base/60 p-4">
                    <FiZap className="text-status-warning mb-2" size={24} />
                    <p className="font-mono text-2xl font-bold text-ink-primary">85%</p>
                    <p className="mt-1 text-xs text-ink-muted">Downtime Reduction</p>
                  </div>
                  <div className="rounded-xl border border-border bg-base/60 p-4">
                    <FiShield className="text-status-healthy mb-2" size={24} />
                    <p className="font-mono text-2xl font-bold text-ink-primary">&lt;2 min</p>
                    <p className="mt-1 text-xs text-ink-muted">Alert Response Time</p>
                  </div>
                  <div className="rounded-xl border border-border bg-base/60 p-4">
                    <FiLock className="text-accent-blue mb-2" size={24} />
                    <p className="font-mono text-2xl font-bold text-ink-primary">100%</p>
                    <p className="mt-1 text-xs text-ink-muted">Encrypted IoT Telemetry</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. CTA SECTION */}
        <section className="relative py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl border border-accent-cyan/30 bg-gradient-to-br from-surface-light via-surface to-base p-10 sm:p-16 text-center shadow-glow">
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent-cyan/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-accent-blue/10 blur-3xl" />

              <h2 className="font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl lg:text-5xl">
                Prevent Downtime Before It Happens
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
                Join industrial engineering teams leveraging MotorGuard AI to protect motor assets, schedule timely maintenance, and maximize overall equipment effectiveness.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to="/register"
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-blue px-7 py-3.5 text-sm font-semibold text-base-900 shadow-glow transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  Get Started
                  <FiArrowRight size={18} />
                </Link>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="rounded-xl border border-border bg-surface px-6 py-3.5 text-sm font-semibold text-ink-primary hover:border-border-light hover:bg-surface-lighter"
                >
                  Explore Dashboard Demo
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 6. FOOTER */}
      <footer className="border-t border-border bg-surface/90 text-xs text-ink-muted">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            {/* Column 1: Brand */}
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-accent-cyan to-accent-blue text-base-900">
                  <FiCpu size={18} />
                </div>
                <span className="font-display text-base font-bold text-ink-primary">
                  MotorGuard <span className="text-accent-cyan">AI</span>
                </span>
              </div>
              <p className="text-ink-secondary text-xs leading-relaxed max-w-xs">
                "Predict failures before they stop production."
              </p>
              <p className="text-[11px] text-ink-muted">
                AI-based Industrial Motor Predictive Maintenance System.
              </p>
            </div>

            {/* Column 2: Navigation */}
            <div>
              <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-ink-primary">Platform</h4>
              <ul className="mt-3 space-y-2">
                <li><a href="#hero" className="hover:text-accent-cyan transition-colors">Home</a></li>
                <li><a href="#features" className="hover:text-accent-cyan transition-colors">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-accent-cyan transition-colors">How It Works</a></li>
                <li><a href="#about" className="hover:text-accent-cyan transition-colors">About</a></li>
              </ul>
            </div>

            {/* Column 3: Features */}
            <div>
              <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-ink-primary">Features</h4>
              <ul className="mt-3 space-y-2">
                <li><Link to="/motors" className="hover:text-accent-cyan transition-colors">Motor Monitoring</Link></li>
                <li><Link to="/analytics" className="hover:text-accent-cyan transition-colors">AI Predictions</Link></li>
                <li><Link to="/maintenance" className="hover:text-accent-cyan transition-colors">Maintenance Work Orders</Link></li>
                <li><Link to="/alerts" className="hover:text-accent-cyan transition-colors">Smart Alerting</Link></li>
              </ul>
            </div>

            {/* Column 4: Access */}
            <div>
              <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-ink-primary">Access</h4>
              <ul className="mt-3 space-y-2">
                <li><Link to="/login" className="hover:text-accent-cyan transition-colors">Engineer Login</Link></li>
                <li><Link to="/login" className="hover:text-accent-cyan transition-colors">Admin Workspace</Link></li>
                <li><Link to="/dashboard" className="hover:text-accent-cyan transition-colors">Live Console Demo</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between border-t border-border/60 pt-6 sm:flex-row">
            <p>© {new Date().getFullYear()} MotorGuard AI. All rights reserved.</p>
            <div className="mt-4 flex gap-6 sm:mt-0">
              <a href="#" className="hover:text-ink-secondary">Privacy Policy</a>
              <a href="#" className="hover:text-ink-secondary">Terms of Service</a>
              <a href="#" className="hover:text-ink-secondary">Security Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
