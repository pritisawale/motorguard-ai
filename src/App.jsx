import { Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from './components/AppLayout.jsx'
import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Dashboard from './pages/Dashboard.jsx'
import MotorMonitoring from './pages/MotorMonitoring.jsx'
import MotorDetails from './pages/MotorDetails.jsx'
import Analytics from './pages/Analytics.jsx'
import PredictiveAnalytics from './pages/PredictiveAnalytics.jsx'
import PredictionDetails from './pages/PredictionDetails.jsx'
import Maintenance from './pages/Maintenance.jsx'
import Alerts from './pages/Alerts.jsx'
import Reports from './pages/Reports.jsx'
import Settings from './pages/Settings.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/motors" element={<MotorMonitoring />} />
        <Route path="/motors/:motorId" element={<MotorDetails />} />
        <Route path="/predictions" element={<PredictiveAnalytics />} />
        <Route path="/predictions/:motorId" element={<PredictionDetails />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/maintenance" element={<Maintenance />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
