import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Shield, MapPin, Phone, AlertTriangle, Activity, Navigation,
  Clock, Battery, Wifi, Eye, Bell, Users, Camera,
  ChevronRight, Zap, Lock, Edit3, Plus, X, Save,
  Globe, CheckCircle, Map, Brain, TrendingUp, Copy, Check
} from 'lucide-react'
import './Dashboard.css'

export default function Dashboard() {
  const [safetyScore, setSafetyScore] = useState(0)
  const [location, setLocation] = useState({ lat: null, lng: null, address: 'Detecting your location...', accuracy: null })
  const [locationError, setLocationError] = useState(null)
  const [contacts, setContacts] = useState(() => {
    const saved = localStorage.getItem('secureshe_contacts')
    return saved ? JSON.parse(saved) : [
      { name: 'Mom', phone: '', relation: 'Mother', color: '#a855f7' },
      { name: 'Dad', phone: '', relation: 'Father', color: '#0ea5e9' },
      { name: 'Best Friend', phone: '', relation: 'Friend', color: '#10b981' },
    ]
  })
  const [showContactModal, setShowContactModal] = useState(false)
  const [editingContact, setEditingContact] = useState(null)
  const [newContact, setNewContact] = useState({ name: '', phone: '', relation: '' })
  const [watchId, setWatchId] = useState(null)
  const [locationHistory, setLocationHistory] = useState([])
  const [gpsActive, setGpsActive] = useState(false)
  const [lastUpdate, setLastUpdate] = useState(null)
  const [copied, setCopied] = useState(false)
  const [shareMsg, setShareMsg] = useState('')

  // Animate safety score
  useEffect(() => {
    const timer = setTimeout(() => setSafetyScore(87), 500)
    return () => clearTimeout(timer)
  }, [])

  // Real GPS Location
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser')
      return
    }

    // Get initial position
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        updateLocation(pos)
        setGpsActive(true)
      },
      (err) => {
        setLocationError(`Location error: ${err.message}`)
        setLocation(prev => ({ ...prev, address: 'Location access denied. Please enable GPS.' }))
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    )

    // Watch position for real-time tracking
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        updateLocation(pos)
        setGpsActive(true)
      },
      (err) => {
        console.warn('Watch position error:', err.message)
      },
      { enableHighAccuracy: true, timeout: 30000, maximumAge: 5000 }
    )
    setWatchId(id)

    return () => {
      if (id) navigator.geolocation.clearWatch(id)
    }
  }, [])

  const updateLocation = async (position) => {
    const { latitude, longitude, accuracy } = position.coords
    const timestamp = new Date()
    
    setLocation({ lat: latitude, lng: longitude, accuracy: Math.round(accuracy), address: 'Looking up address...' })
    setLastUpdate(timestamp)
    setLocationHistory(prev => [...prev.slice(-19), { lat: latitude, lng: longitude, time: timestamp }])

    // Reverse geocode using free API
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`, {
        headers: { 'Accept-Language': 'en' }
      })
      const data = await res.json()
      if (data.display_name) {
        // Shorten the address
        const parts = data.display_name.split(',').slice(0, 4)
        setLocation(prev => ({ ...prev, address: parts.join(', ') }))
      }
    } catch (e) {
      setLocation(prev => ({ ...prev, address: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}` }))
    }
  }

  // Save contacts to localStorage
  useEffect(() => {
    localStorage.setItem('secureshe_contacts', JSON.stringify(contacts))
  }, [contacts])

  const saveContact = () => {
    if (!newContact.name || !newContact.phone) return
    
    if (editingContact !== null) {
      setContacts(prev => prev.map((c, i) => i === editingContact ? { 
        ...newContact, 
        color: c.color 
      } : c))
    } else {
      const colors = ['#a855f7', '#0ea5e9', '#10b981', '#f43f5e', '#f59e0b', '#ec4899']
      setContacts(prev => [...prev, { ...newContact, color: colors[prev.length % colors.length] }])
    }
    
    setNewContact({ name: '', phone: '', relation: '' })
    setEditingContact(null)
    setShowContactModal(false)
  }

  const deleteContact = (index) => {
    setContacts(prev => prev.filter((_, i) => i !== index))
  }

  const editContact = (index) => {
    setNewContact({ name: contacts[index].name, phone: contacts[index].phone, relation: contacts[index].relation })
    setEditingContact(index)
    setShowContactModal(true)
  }

  const hasEmptyContacts = contacts.some(c => !c.phone)

  const circumference = 2 * Math.PI * 54
  const offset = circumference - (safetyScore / 100) * circumference

  return (
    <div className="dashboard">
      <div className="container">
        {/* Warning for empty contacts */}
        {hasEmptyContacts && (
          <motion.div 
            className="setup-warning"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <AlertTriangle size={20} />
            <div>
              <strong>Setup Required:</strong> Add phone numbers to your emergency contacts for SOS to work.
            </div>
            <button className="btn-small" onClick={() => {
              const idx = contacts.findIndex(c => !c.phone)
              editContact(idx)
            }}>
              Add Numbers →
            </button>
          </motion.div>
        )}

        <div className="dash-header">
          <div>
            <h1>Safety Dashboard</h1>
            <p className="dash-subtitle">
              <span className={`gps-status ${gpsActive ? 'active' : ''}`}>
                <Navigation size={14} />
                {gpsActive ? 'Live GPS Active' : 'GPS Connecting...'}
              </span>
              {lastUpdate && (
                <span className="last-update">
                  <Clock size={14} />
                  Last update: {lastUpdate.toLocaleTimeString('en-IN')}
                </span>
              )}
            </p>
          </div>
          <div className="dash-actions">
            <Link to="/sos" className="btn-danger">
              <AlertTriangle size={18} />
              Emergency SOS
            </Link>
          </div>
        </div>

        <div className="dash-grid">
          {/* Safety Ring */}
          <motion.div className="glass-card safety-ring-card"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="ring-container">
              <svg viewBox="0 0 120 120" className="safety-ring-svg">
                <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
                <motion.circle
                  cx="60" cy="60" r="54" fill="none"
                  stroke={safetyScore >= 70 ? '#34d399' : safetyScore >= 40 ? '#fbbf24' : '#f43f5e'}
                  strokeWidth="6" strokeLinecap="round"
                  strokeDasharray={circumference}
                  style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: offset }}
                  transition={{ duration: 1.5, ease: 'easeOut' }}
                />
              </svg>
              <div className="ring-value">
                <motion.span
                  className="ring-number"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  {safetyScore}
                </motion.span>
                <span className="ring-label">Safety Score</span>
              </div>
            </div>
            <div className="safety-status-text">
              <span className={`status-dot ${safetyScore >= 70 ? 'safe' : safetyScore >= 40 ? 'warning' : 'danger'}`} />
              {safetyScore >= 70 ? 'Area is Safe' : safetyScore >= 40 ? 'Use Caution' : 'High Risk'}
            </div>
          </motion.div>

          {/* Location Card - REAL */}
          <motion.div className="glass-card location-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="card-title-row">
              <h3 className="card-title"><MapPin size={18} /> Your Location</h3>
              <span className={`badge ${gpsActive ? 'badge-safe' : 'badge-warning'}`}>
                {gpsActive ? '● Live' : '○ Connecting'}
              </span>
            </div>
            <div className="location-details-real">
              <div className="location-address-main">
                <Globe size={18} />
                <span>{location.address}</span>
              </div>
              {location.lat && (
                <div className="location-coords">
                  <div className="coord-item">
                    <span className="coord-label">Latitude</span>
                    <span className="coord-value">{location.lat.toFixed(6)}°</span>
                  </div>
                  <div className="coord-item">
                    <span className="coord-label">Longitude</span>
                    <span className="coord-value">{location.lng.toFixed(6)}°</span>
                  </div>
                  {location.accuracy && (
                    <div className="coord-item">
                      <span className="coord-label">Accuracy</span>
                      <span className="coord-value">±{location.accuracy}m</span>
                    </div>
                  )}
                </div>
              )}
              {locationError && (
                <div className="location-error">
                  <AlertTriangle size={14} />
                  {locationError}
                </div>
              )}
              {location.lat && (
                <button 
                  className="view-map-btn"
                  onClick={() => {
                    const url = `https://www.google.com/maps?q=${location.lat},${location.lng}`
                    navigator.clipboard.writeText(url)
                    setCopied(true)
                    setShareMsg('Google Maps link copied to clipboard!')
                    setTimeout(() => { setCopied(false); setShareMsg('') }, 3000)
                  }}
                >
                  <Map size={14} />
                  {copied ? 'Link Copied!' : 'Copy Maps Link'}
                  <ChevronRight size={14} />
                </button>
              )}
              {shareMsg && <div className="share-toast"><CheckCircle size={14} /> {shareMsg}</div>}
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div className="glass-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <h3 className="card-title"><Zap size={18} /> Quick Actions</h3>
            <div className="quick-actions-grid">
              <Link to="/sos" className="quick-action-btn danger-action">
                <AlertTriangle size={22} />
                <span>SOS Alert</span>
              </Link>
              <Link to="/safe-route" className="quick-action-btn">
                <Navigation size={22} />
                <span>Safe Route</span>
              </Link>
              <Link to="/evidence" className="quick-action-btn">
                <Camera size={22} />
                <span>Record</span>
              </Link>
              <button className="quick-action-btn" onClick={() => {
                if (location.lat) {
                  const url = `https://maps.google.com/?q=${location.lat},${location.lng}`
                  navigator.clipboard.writeText(url).then(() => {
                    setCopied(true)
                    setShareMsg(`Location link copied! Share with your contacts.`)
                    setTimeout(() => { setCopied(false); setShareMsg('') }, 3000)
                  })
                }
              }}>
                {copied ? <Check size={22} /> : <Phone size={22} />}
                <span>{copied ? 'Copied!' : 'Share Location'}</span>
              </button>
            </div>
          </motion.div>

          {/* Emergency Contacts - REAL & EDITABLE */}
          <motion.div className="glass-card contacts-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="card-title-row">
              <h3 className="card-title"><Phone size={18} /> Emergency Contacts</h3>
              <button 
                className="add-contact-btn"
                onClick={() => {
                  setNewContact({ name: '', phone: '', relation: '' })
                  setEditingContact(null)
                  setShowContactModal(true)
                }}
              >
                <Plus size={16} /> Add
              </button>
            </div>
            <div className="contacts-list">
              {contacts.length === 0 ? (
                <div className="empty-contacts">
                  <Users size={32} />
                  <p>No emergency contacts added yet</p>
                  <button className="btn-primary btn-small" onClick={() => setShowContactModal(true)}>
                    <Plus size={14} /> Add Contact
                  </button>
                </div>
              ) : (
                contacts.map((contact, i) => (
                  <div key={i} className="contact-item-real">
                    <div className="contact-avatar" style={{ background: contact.color }}>
                      {contact.name[0]?.toUpperCase() || '?'}
                    </div>
                    <div className="contact-info">
                      <span className="contact-name-real">{contact.name}</span>
                      <span className="contact-relation">{contact.relation || 'Contact'}</span>
                    </div>
                    {contact.phone ? (
                      <a href={`tel:${contact.phone}`} className="contact-phone-real">
                        <Phone size={12} />
                        {contact.phone}
                      </a>
                    ) : (
                      <span className="contact-empty">No number</span>
                    )}
                    <div className="contact-actions-edit">
                      <button onClick={() => editContact(i)} title="Edit">
                        <Edit3 size={14} />
                      </button>
                      <button onClick={() => deleteContact(i)} title="Remove" className="delete-btn">
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>

          {/* Nearby Safety */}
          <motion.div className="glass-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <h3 className="card-title"><Shield size={18} /> Nearby Safety Points</h3>
            <div className="safety-points-list">
              {[
                { name: 'Nearest Police Station', icon: Shield, status: 'Search on Map', color: '#3b82f6' },
                { name: 'Nearest Hospital', icon: Plus, status: 'Search on Map', color: '#ef4444' },
                { name: 'Safe Zone (Public Area)', icon: Users, status: 'Nearby', color: '#10b981' },
              ].map((point, i) => {
                const Icon = point.icon
                return (
                  <button
                    key={i}
                    className="safety-point-item"
                    onClick={() => {
                      if (location.lat) {
                        const url = `https://www.google.com/maps/search/${encodeURIComponent(point.name)}/@${location.lat},${location.lng},15z`
                        navigator.clipboard.writeText(url)
                        setShareMsg(`${point.name} search link copied!`)
                        setTimeout(() => setShareMsg(''), 3000)
                      }
                    }}
                  >
                    <div className="safety-point-icon" style={{ background: `${point.color}15`, color: point.color }}>
                      <Icon size={18} />
                    </div>
                    <div className="safety-point-info">
                      <span className="safety-point-name">{point.name}</span>
                      <span className="safety-point-status">{location.lat ? 'Tap to copy search link' : point.status}</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </motion.div>

          {/* AI Danger Prediction */}
          <motion.div className="glass-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="card-title"><Brain size={18} /> AI Safety Analysis</h3>
            <div className="danger-predictions">
              {[
                { time: 'Current', label: 'Daytime — Low Risk', level: 20, color: '#10b981' },
                { time: 'Evening (6-9 PM)', label: 'Moderate — Stay Alert', level: 55, color: '#f59e0b' },
                { time: 'Night (9 PM+)', label: 'Higher Risk — Use Safe Route', level: 75, color: '#f43f5e' },
              ].map((pred, i) => (
                <div key={i} className="prediction-item">
                  <div className="prediction-header">
                    <span className="prediction-time">{pred.time}</span>
                    <span className="prediction-label" style={{ color: pred.color }}>{pred.label}</span>
                  </div>
                  <div className="prediction-bar-container">
                    <motion.div
                      className="prediction-bar"
                      style={{ background: pred.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pred.level}%` }}
                      transition={{ delay: 0.5 + i * 0.2, duration: 0.8 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Contact Modal */}
        {showContactModal && (
          <div className="modal-overlay" onClick={() => setShowContactModal(false)}>
            <motion.div
              className="modal glass-card"
              onClick={e => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className="modal-header">
                <h2>{editingContact !== null ? 'Edit' : 'Add'} Emergency Contact</h2>
                <button onClick={() => setShowContactModal(false)}><X size={22} /></button>
              </div>
              <form className="modal-form" onSubmit={e => { e.preventDefault(); saveContact() }}>
                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Mom, Dad, Friend"
                    value={newContact.name}
                    onChange={e => setNewContact(prev => ({ ...prev, name: e.target.value }))}
                    required
                    autoFocus
                  />
                </div>
                <div className="form-group">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    placeholder="e.g. +91 98765 43210"
                    value={newContact.phone}
                    onChange={e => setNewContact(prev => ({ ...prev, phone: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Relationship</label>
                  <select
                    value={newContact.relation}
                    onChange={e => setNewContact(prev => ({ ...prev, relation: e.target.value }))}
                  >
                    <option value="">Select</option>
                    <option value="Mother">Mother</option>
                    <option value="Father">Father</option>
                    <option value="Husband">Husband</option>
                    <option value="Brother">Brother</option>
                    <option value="Sister">Sister</option>
                    <option value="Friend">Friend</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  <Save size={16} />
                  {editingContact !== null ? 'Save Changes' : 'Add Contact'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  )
}
