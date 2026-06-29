import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Shield, Menu, X, Home, LayoutDashboard, AlertTriangle, 
  Map, Scale, Users, Camera, LogIn, ChevronRight
} from 'lucide-react'
import './Navbar.css'

const navLinks = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/sos', label: 'SOS', icon: AlertTriangle },
  { path: '/safe-route', label: 'Safe Route', icon: Map },
  { path: '/legal-assistant', label: 'Legal AI', icon: Scale },
  { path: '/community', label: 'Community', icon: Users },
  { path: '/evidence', label: 'Evidence', icon: Camera },
]

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setIsOpen(false)
  }, [location.pathname])

  return (
    <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <div className="brand-icon">
            <Shield size={24} />
          </div>
          <span className="brand-text">
            Secure<span className="brand-accent">She</span>
          </span>
        </Link>

        <div className="navbar-links">
          {navLinks.map(link => {
            const Icon = link.icon
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
              >
                <Icon size={16} />
                <span>{link.label}</span>
              </Link>
            )
          })}
        </div>

        <div className="navbar-actions">
          <Link to="/sos" className="sos-btn-nav">
            <span className="sos-pulse" />
            <AlertTriangle size={16} />
            SOS
          </Link>
          <Link to="/login" className="login-btn-nav">
            <LogIn size={16} />
            Login
          </Link>
          <button className="mobile-toggle" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mobile-menu-inner">
              {navLinks.map((link, i) => {
                const Icon = link.icon
                return (
                  <motion.div
                    key={link.path}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link
                      to={link.path}
                      className={`mobile-link ${location.pathname === link.path ? 'active' : ''}`}
                    >
                      <Icon size={20} />
                      <span>{link.label}</span>
                      <ChevronRight size={16} className="mobile-link-arrow" />
                    </Link>
                  </motion.div>
                )
              })}
              <div className="mobile-actions">
                <Link to="/sos" className="btn-danger" style={{ width: '100%', justifyContent: 'center' }}>
                  <AlertTriangle size={18} />
                  Emergency SOS
                </Link>
                <Link to="/login" className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                  <LogIn size={18} />
                  Sign In
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
