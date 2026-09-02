# MotorGuard AI — Frontend (Part 1)

AI-Powered Predictive Maintenance Platform for Industrial Motors.

## Stack
React 18 · Vite · Tailwind CSS · React Router · React Icons

## Setup

```bash
npm install
npm run dev
```

Then open the printed local URL (default http://localhost:5173).

## What's included in Part 1
- `/login` — role-based login screen (Admin / Company Engineer)
- `/dashboard` — KPI placeholder dashboard
- `/motors`, `/analytics`, `/maintenance`, `/alerts`, `/reports`, `/settings` — "Coming Soon" placeholders
- Sidebar + Navbar shell shared across all authenticated routes

Login is a placeholder (no real backend yet) — submitting the form stores the
selected role in `localStorage` and routes to `/dashboard`.
