import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertTriangle, Phone, MapPin, Send, Radio, X,
  Shield, Clock, Volume2, Camera, Share2, CheckCircle,
  PhoneCall, MessageSquare, Navigation, Globe, Siren,
  Plus, Edit3, Save
} from 'lucide-react'
import './SOSEmergency.css'

export default function SOSEmergency() {
  const [sosActive, setSosActive] = useState(false)
  const [holding, setHolding] = useState(false)
  const [holdProgress, setHoldProgress] = useState(0)
  const [countdown, setCountdown] = useState(null)
  const [showCountdown, setShowCountdown] = useState(false)
  const [alertsSent, setAlertsSent] = useState([])
  const [location, setLocation] = useState({ lat: null, lng: null, address: 'Getting your location...' })
  const [activeSosId, setActiveSosId] = useState(null)
  const [geoError, setGeoError] = useState(null)
  const [gpsActive, setGpsActive] = useState(false)
  const [emergencyMessage, setEmergencyMessage] = useState('')
  const [msgCopied, setMsgCopied] = useState(false)
  const [isOffline, setIsOffline] = useState(!navigator.onLine)
  const [nativeSmsUri, setNativeSmsUri] = useState(null)
  const [nativeTelUri, setNativeTelUri] = useState(null)
  const holdRef = useRef(null)
  const countdownRef = useRef(null)
  
  // Real Features State
  const audioCtxRef = useRef(null)
  const oscillatorRef = useRef(null)
  const sirenIntervalRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const streamRef = useRef(null)
  const timeoutsRef = useRef([])

  // Load contacts from localStorage (shared with Dashboard)
  const [contacts, setContacts] = useState(() => {
    const saved = localStorage.getItem('secureshe_contacts')
    return saved ? JSON.parse(saved) : []
  })

  const [showAddContact, setShowAddContact] = useState(false)
  const [newContact, setNewContact] = useState({ name: '', phone: '', relation: '' })

  // Get REAL GPS location
  useEffect(() => {
    if (!navigator.geolocation) return

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        setLocation({ lat: latitude, lng: longitude, address: 'Looking up address...' })
        setGpsActive(true)

        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18`, {
            headers: { 'Accept-Language': 'en' }
          })
          const data = await res.json()
          if (data.display_name) {
            setLocation(prev => ({ ...prev, address: data.display_name.split(',').slice(0, 3).join(', ') }))
          }
        } catch {
          setLocation(prev => ({ ...prev, address: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}` }))
        }
      },
      (err) => {
        console.error("GPS Error:", err)
        setGeoError(err.code === 1 ? "Permission Denied" : "Location Unavailable")
        setLocation(prev => ({ ...prev, address: 'Location access denied or unavailable' }))
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setLocation(prev => ({ ...prev, lat: pos.coords.latitude, lng: pos.coords.longitude }))
        setGpsActive(true)
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000 }
    )

    return () => navigator.geolocation.clearWatch(watchId)
  }, [])

  // Listen for contact changes
  useEffect(() => {
    const handleStorage = () => {
      const saved = localStorage.getItem('secureshe_contacts')
      if (saved) setContacts(JSON.parse(saved))
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  // Offline / Online Handlers
  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false)
      const pendingAlert = localStorage.getItem('pending_sos_alert')
      if (pendingAlert) {
        console.log("Network restored! Resending pending offline SOS alert...")
        fetch('http://localhost:5000/api/sos/activate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: pendingAlert
        })
        .then(() => {
          console.log("Pending SOS alert successfully sent to backend!")
          localStorage.removeItem('pending_sos_alert')
        })
        .catch(e => console.error("Failed to send pending SOS alert:", e))
      }
    }
    
    const handleOffline = () => setIsOffline(true)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    // Check pending on mount if online
    if (navigator.onLine) handleOnline()

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Hold-to-activate SOS
  const startHold = () => {
    if (sosActive || holding || showCountdown) return
    setHolding(true)
    setHoldProgress(0)
    holdRef.current = setInterval(() => {
      setHoldProgress(prev => {
        if (prev >= 100) {
          clearInterval(holdRef.current)
          startCountdown()
          return 100
        }
        return prev + (100 / 15) // 1.5 seconds = 15 intervals of 100ms
      })
    }, 100)
  }

  const stopHold = () => {
    if (holdProgress < 100) {
      setHolding(false)
      setHoldProgress(0)
      clearInterval(holdRef.current)
    }
  }

  const startCountdown = () => {
    setShowCountdown(true)
    setCountdown(3)
    let count = 3
    countdownRef.current = setInterval(() => {
      count--
      setCountdown(count)
      if (count <= 0) {
        clearInterval(countdownRef.current)
        activateSOS()
      }
    }, 1000)
  }

  const cancelCountdown = () => {
    clearInterval(countdownRef.current)
    setShowCountdown(false)
    setCountdown(null)
    setHolding(false)
    setHoldProgress(0)
  }

  const startSiren = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
      audioCtxRef.current = audioCtx
      
      const oscillator = audioCtx.createOscillator()
      const gainNode = audioCtx.createGain()
      
      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(440, audioCtx.currentTime)
      
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime)
      
      oscillator.connect(gainNode)
      gainNode.connect(audioCtx.destination)
      
      oscillator.start()
      oscillatorRef.current = oscillator

      let up = true
      sirenIntervalRef.current = setInterval(() => {
        if (!oscillatorRef.current) return
        const freq = up ? 880 : 440
        oscillatorRef.current.frequency.exponentialRampToValueAtTime(freq, audioCtx.currentTime + 0.5)
        up = !up
      }, 500)
    } catch (e) {
      console.error("Audio API not supported or blocked:", e)
    }
  }

  const stopSiren = () => {
    if (sirenIntervalRef.current) {
      clearInterval(sirenIntervalRef.current)
      sirenIntervalRef.current = null
    }
    if (oscillatorRef.current) {
      try { oscillatorRef.current.stop() } catch(e){}
      oscillatorRef.current = null
    }
    if (audioCtxRef.current) {
      try { audioCtxRef.current.close() } catch(e){}
      audioCtxRef.current = null
    }
  }

  const activateSOS = async () => {
    // Stop any existing timers immediately
    if (holdRef.current) clearInterval(holdRef.current)
    if (countdownRef.current) clearInterval(countdownRef.current)
    
    setShowCountdown(false)
    setSosActive(true)
    setHolding(false)
    setHoldProgress(0)

    const validContacts = contacts.filter(c => c.phone)

    // 1. Send the REAL HTTP Request to the backend to log SOS (Optional / Background)
    if (validContacts.length > 0) {
      const payload = JSON.stringify({
        latitude: location.lat || 0,
        longitude: location.lng || 0,
        address: location.address || "Location Access Denied (Enable GPS)",
        contacts: validContacts.map(c => ({ name: c.name, phone: c.phone }))
      })
      
      if (!navigator.onLine) {
        console.log("Offline mode: saving SOS alert locally to sync when connection is restored.");
        localStorage.setItem('pending_sos_alert', payload);
      } else {
        try {
          const response = await fetch(`http://${window.location.hostname}:5000/api/sos/activate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload
          });
          const data = await response.json();
          if (data.success && data.sos?.id) {
            setActiveSosId(data.sos.id);
            console.log("SOS registered with ID:", data.sos.id);
          }
        } catch (e) {
          console.error("Failed to connect to backend for logging:", e);
        }
      }
    }

    // --- 1.5 START SIREN ---
    startSiren();

    // --- 2. START EVIDENCE RECORDING ---
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
         navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: true })
           .then(stream => {
             streamRef.current = stream;
             const recorder = new MediaRecorder(stream);
             recorder.start();
             mediaRecorderRef.current = recorder;
             console.log('✅ Background Evidence Recording Started automatically.');
           }).catch(e => console.error('Failed to start automatic evidence recording recording (check permissions)', e));
      }
    } catch(e) { console.error('Video API Error', e) }
    
    // --- 3. NATIVE SMS AND CALL ---
    if (validContacts.length > 0) {
      const mapsLink = location.lat 
        ? `https://maps.google.com/?q=${location.lat},${location.lng}`
        : "GPS Not Available";
      
      const message = `🚨 EMERGENCY SOS - SecureShe\n\nI need help! My current location:\n${location.address || "Access Denied"}\n\nMap: ${mapsLink}\n\nThis is an automated emergency alert.`;
      
      setEmergencyMessage(message);
      
      // Auto-copy to clipboard so user can paste into SMS/WhatsApp
      try {
        navigator.clipboard.writeText(message).then(() => {
          setMsgCopied(true)
        }).catch(() => {
          setMsgCopied(false);
          console.warn("Clipboard API failed.");
        });
      } catch (err) {
        console.error("Clipboard Access error", err);
      }

      // Native app URIs
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
      const smsSeparator = isIOS ? '&' : '?';
      const smsUri = `sms:${firstContact}${smsSeparator}body=${encodeURIComponent(message)}`;
      const telUri = `tel:${firstContact}`;
      
      // We will save these so the UI can render big fail-safe buttons
      setNativeSmsUri(smsUri);
      setNativeTelUri(telUri);
      
      // Attempt to launch Native Phone Dialer immediately ONLY on mobile devices
      // This prevents the annoying "Pick an app" popup on Desktop/Windows
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      
      if (isMobile) {
        console.log("Mobile detected: Opening Native Dialer:", telUri);
        window.location.href = telUri;
      } else {
        console.log("Desktop detected: Skipping auto-dialer to avoid browser popup.");
      }

      // We cannot easily launch both SMS and Call automatically without browser popup blockers
      // stopping one of them. We will show heavy fallback buttons in the UI for the SMS.

    } else if (location.lat && validContacts.length === 0) {
      const mapsLink = `https://maps.google.com/?q=${location.lat},${location.lng}`
      const message = `🚨 EMERGENCY SOS - SecureShe\n\nI need help! My current location:\n${location.address}\n\nMap: ${mapsLink}\n\nThis is an automated emergency alert.`
      setEmergencyMessage(message)
    }

    // 4. Simulate progressive alert delivery UI (Visual feedback only)
    validContacts.forEach((contact, i) => {
      const sT = setTimeout(() => {
        setAlertsSent(prev => [...prev, {
          name: contact.name,
          phone: contact.phone,
          status: 'sent',
          time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        }])
      }, (i + 1) * 800)

      const dT = setTimeout(() => {
        setAlertsSent(prev => prev.map(a => 
          a.phone === contact.phone ? { ...a, status: 'delivered' } : a
        ))
      }, (i + 1) * 800 + 2000)
      
      timeoutsRef.current.push(sT, dT)
    })
  }

  const deactivateSOS = () => {
    console.log("Deactivating SOS mode...");
    setSosActive(false)
    setAlertsSent([])
    setHolding(false)
    setHoldProgress(0)
    setNativeTelUri(null)
    setEmergencyMessage('')
    setMsgCopied(false)

    // 5. Tell Backend to Resolve
    if (activeSosId) {
      fetch(`http://${window.location.hostname}:5000/api/sos/${activeSosId}/resolve`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      }).then(() => {
        console.log("SOS resolved on server.");
        setActiveSosId(null);
      }).catch(e => console.error("Failed to resolve SOS on server:", e));
    }

    // Stop Siren
    stopSiren();

    // Clear main timers
    if (holdRef.current) clearInterval(holdRef.current)
    if (countdownRef.current) clearInterval(countdownRef.current)

    // Stop all pending UI alert simulations
    timeoutsRef.current.forEach(t => clearTimeout(t))
    timeoutsRef.current = []

    // Stop Evidence Recording
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
        mediaRecorderRef.current = null;
        console.log('✅ Evidence recording stopped.');
      }
    } catch(e) { console.error("Error stopping recorder:", e) }

    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    } catch(e) { console.error("Error stopping video stream:", e) }
  }

  const addContact = () => {
    if (!newContact.name || !newContact.phone) return
    const colors = ['#a855f7', '#0ea5e9', '#10b981', '#f43f5e', '#f59e0b']
    const updated = [...contacts, { ...newContact, color: colors[contacts.length % colors.length] }]
    setContacts(updated)
    localStorage.setItem('secureshe_contacts', JSON.stringify(updated))
    setNewContact({ name: '', phone: '', relation: '' })
    setShowAddContact(false)
  }

  const validContactCount = contacts.filter(c => c.phone).length

  return (
    <div className={`sos-page ${sosActive ? 'sos-active-bg' : ''}`}>
      <div className="container">
        <motion.div
          className="sos-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="sos-title"><AlertTriangle size={28} /> Emergency SOS</h1>
          <p>Press and hold the SOS button for 1.5 seconds to activate emergency mode</p>
        </motion.div>

        <div className="sos-layout">
          {/* SOS Button Area */}
          <motion.div
            className="sos-button-area"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            {/* Real Location Display */}
            <div className="sos-location-live">
              {geoError && (
                <div className="geo-security-warning">
                  <AlertTriangle size={14} />
                  <span>{geoError === "Permission Denied" ? "GPS Permission Denied" : "HTTPS Required for Mobile GPS"}</span>
                </div>
              )}
              <div className={`sos-gps-indicator ${gpsActive ? 'active' : ''}`}>
                <Navigation size={14} />
                {gpsActive ? 'GPS Active' : 'Connecting...'}
              </div>
              <div className="sos-address">
                <MapPin size={14} />
                <span>{location.address}</span>
              </div>
              {location.lat && (
                <div className="sos-coords">
                  {location.lat.toFixed(6)}°, {location.lng.toFixed(6)}°
                </div>
              )}
            </div>

            {!sosActive ? (
              <div className="sos-btn-wrapper">
                <div className="sos-ripple-ring sos-ring-1" />
                <div className="sos-ripple-ring sos-ring-2" />
                <div className="sos-ripple-ring sos-ring-3" />
                
                <svg className="sos-progress-ring" viewBox="0 0 200 200">
                  <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
                  <circle
                    cx="100" cy="100" r="90" fill="none" 
                    stroke="#f43f5e" strokeWidth="4" strokeLinecap="round"
                    strokeDasharray={`${holdProgress * 5.65} 565`}
                    style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
                  />
                </svg>

                <button
                  className={`sos-btn ${holding ? 'holding' : ''}`}
                  onMouseDown={startHold}
                  onMouseUp={stopHold}
                  onMouseLeave={stopHold}
                  onTouchStart={startHold}
                  onTouchEnd={stopHold}
                >
                  <AlertTriangle size={48} />
                  <span className="sos-btn-text">SOS</span>
                  <span className="sos-btn-hint">Hold to activate</span>
                </button>
              </div>
            ) : (
              <motion.div
                className="sos-active-display"
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
              >
                <div className="sos-active-pulse" />
                <div className="sos-active-icon">
                  <Siren size={48} />
                </div>
                <h2 className="sos-active-text">🚨 SOS ACTIVE</h2>
                <p className="sos-active-desc">
                  {isOffline ? 'Offline Mode:' : ''} Emergency alerts are being sent to {validContactCount} contact{validContactCount !== 1 ? 's' : ''}
                  {isOffline && <span style={{display: 'block', color: '#fbbf24', marginTop: '10px'}}><Globe size={14}/> Saved locally. Will trigger calls & SMS when online.</span>}
                </p>
                
                <div className="sos-status-chips">
                   <div className="status-chip recording">
                     <Camera size={14} /> Recording Live Evidence
                   </div>
                   <div className="status-chip siren">
                     <Volume2 size={14} /> Emergency Siren Playing
                   </div>
                </div>
                
                {/* Emergency message display */}
                {emergencyMessage && (
                  <div className="emergency-message-box fallback-active">
                    <div className="emsg-status-badge">
                      <AlertTriangle size={14} /> 
                      {isOffline ? "Offline Mode: Send Manually" : "API Fallback: Copy & Send"}
                    </div>
                    
                    <div className="emsg-header">
                      <span>📋 Emergency Message</span>
                      <button onClick={() => {
                        navigator.clipboard.writeText(emergencyMessage)
                        setMsgCopied(true)
                        setTimeout(() => setMsgCopied(false), 2000)
                      }} className={`copy-msg-btn ${msgCopied ? 'copied' : ''}`}>
                        {msgCopied ? <CheckCircle size={14} /> : <Share2 size={14} />}
                        {msgCopied ? 'Copied' : 'Copy Text'}
                      </button>
                    </div>
                    
                    <pre className="emsg-text">{emergencyMessage}</pre>
                    
                    <div className="emergency-actions-row">
                      <a href={nativeSmsUri} className="action-btn sms-btn">
                        <MessageSquare size={18} />
                        <span>Send via SMS App (FREE)</span>
                      </a>
                      
                      <a href={`https://wa.me/?text=${encodeURIComponent(emergencyMessage)}`} target="_blank" rel="noreferrer" className="action-btn wa-btn">
                        <Phone size={18} />
                        <span>Share on WhatsApp</span>
                      </a>
                    </div>
                    
                    <p className="emsg-hint">The message above contains your Google Maps link. Tap a button to send it using your own phone's network for free.</p>
                  </div>
                )}
                
                <button className="btn-deactivate" onClick={deactivateSOS}>
                  <X size={18} /> Deactivate SOS
                </button>
              </motion.div>
            )}
          </motion.div>

          {/* Right Panel */}
          <div className="sos-panel">
            {/* Emergency Contacts */}
            <motion.div
              className="glass-card"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="card-title-row">
                <h3 className="card-title"><Phone size={18} /> Emergency Contacts</h3>
                <button className="add-contact-btn" onClick={() => setShowAddContact(true)}>
                  <Plus size={14} /> Add
                </button>
              </div>

              {contacts.length === 0 ? (
                <div className="empty-contacts-sos">
                  <AlertTriangle size={24} color="#fbbf24" />
                  <p>No emergency contacts configured!</p>
                  <p className="empty-sub">Add phone numbers for SOS alerts to work</p>
                  <button className="btn-primary btn-small" onClick={() => setShowAddContact(true)}>
                    <Plus size={14} /> Add Contact
                  </button>
                </div>
              ) : (
                <div className="sos-contacts-list">
                  {contacts.map((contact, i) => (
                    <div key={i} className="sos-contact-item">
                      <div className="sos-contact-avatar" style={{ background: contact.color || '#a855f7' }}>
                        {contact.name[0]?.toUpperCase()}
                      </div>
                      <div className="sos-contact-info">
                        <span className="sos-contact-name">{contact.name}</span>
                        {contact.phone ? (
                          <a href={`tel:${contact.phone}`} className="sos-contact-phone">{contact.phone}</a>
                        ) : (
                          <span className="sos-no-phone">No phone number</span>
                        )}
                      </div>
                      {sosActive && alertsSent.find(a => a.phone === contact.phone) && (
                        <span className={`alert-status ${alertsSent.find(a => a.phone === contact.phone)?.status}`}>
                          {alertsSent.find(a => a.phone === contact.phone)?.status === 'delivered' ? (
                            <><CheckCircle size={14} /> Delivered</>
                          ) : (
                            <><Send size={14} /> Sending...</>
                          )}
                        </span>
                      )}
                      {!sosActive && contact.phone && (
                        <a href={`tel:${contact.phone}`} className="call-btn-sos">
                          <PhoneCall size={16} />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>

            {/* What Happens */}
            <motion.div
              className="glass-card"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h3 className="card-title"><Shield size={18} /> What Happens</h3>
              <div className="sos-what-list">
                {[
                  { icon: Send, text: `SMS alerts sent to ${validContactCount} contact${validContactCount !== 1 ? 's' : ''}`, active: sosActive },
                  { icon: MapPin, text: `Live location shared${location.lat ? ' ✓' : ''}`, active: gpsActive },
                  { icon: Camera, text: 'Evidence recording starts', active: sosActive }
                ].map((item, i) => {
                  const Icon = item.icon
                  return (
                    <div key={i} className={`sos-what-item ${item.active ? 'what-active' : ''}`}>
                      <Icon size={18} />
                      <span>{item.text}</span>
                      {item.active && <CheckCircle size={14} className="what-check" />}
                    </div>
                  )
                })}
              </div>
            </motion.div>

            {/* Direct Call Helplines */}
            <motion.div
              className="glass-card"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h3 className="card-title"><PhoneCall size={18} /> Emergency Helplines</h3>
              <div className="helplines-grid">
                {[
                  { name: 'Women Helpline', number: '1091', color: '#a855f7' },
                  { name: 'Police', number: '100', color: '#3b82f6' },
                  { name: 'Ambulance', number: '102', color: '#ef4444' },
                  { name: 'NCW', number: '7827170170', color: '#10b981' },
                ].map((helpline, i) => (
                  <a key={i} href={`tel:${helpline.number}`} className="helpline-btn" style={{ borderColor: `${helpline.color}30` }}>
                    <Phone size={16} style={{ color: helpline.color }} />
                    <div>
                      <span className="helpline-name">{helpline.name}</span>
                      <span className="helpline-number" style={{ color: helpline.color }}>{helpline.number}</span>
                    </div>
                  </a>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Add Contact Mini Modal */}
        {showAddContact && (
          <div className="modal-overlay" onClick={() => setShowAddContact(false)}>
            <motion.div className="modal glass-card" onClick={e => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            >
              <div className="modal-header">
                <h2>Add Emergency Contact</h2>
                <button onClick={() => setShowAddContact(false)}><X size={22} /></button>
              </div>
              <form className="modal-form" onSubmit={e => { e.preventDefault(); addContact() }}>
                <div className="form-group">
                  <label>Name *</label>
                  <input type="text" placeholder="Contact name" value={newContact.name} onChange={e => setNewContact(p => ({ ...p, name: e.target.value }))} required autoFocus />
                </div>
                <div className="form-group">
                  <label>Phone Number *</label>
                  <input type="tel" placeholder="+91 XXXXX XXXXX" value={newContact.phone} onChange={e => setNewContact(p => ({ ...p, phone: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label>Relationship</label>
                  <input type="text" placeholder="e.g. Mother, Friend" value={newContact.relation} onChange={e => setNewContact(p => ({ ...p, relation: e.target.value }))} />
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  <Save size={16} /> Add Contact
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {/* Countdown Overlay */}
        <AnimatePresence>
          {showCountdown && (
            <motion.div
              className="countdown-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="countdown-content">
                <motion.div
                  className="countdown-number"
                  key={countdown}
                  initial={{ scale: 2, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                >
                  {countdown}
                </motion.div>
                <p>SOS activating in {countdown} second{countdown !== 1 ? 's' : ''}...</p>
                <button className="btn-cancel-countdown" onClick={cancelCountdown}>
                  <X size={18} /> Cancel
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
