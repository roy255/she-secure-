import { Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'
import SOSEmergency from './pages/SOSEmergency'
import SafeRoute from './pages/SafeRoute'
import LegalAssistant from './pages/LegalAssistant'
import Community from './pages/Community'
import Evidence from './pages/Evidence'
import Login from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'

function App() {
  return (
    <div className="page-wrapper">
      <Navbar />
      <main className="page-content">
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/sos" element={<SOSEmergency />} />
            <Route path="/safe-route" element={<SafeRoute />} />
            <Route path="/legal-assistant" element={<LegalAssistant />} />
            <Route path="/community" element={<Community />} />
            <Route path="/evidence" element={<Evidence />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  )
}

export default App
