import { useState, useEffect } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Shield, AlertTriangle, Map, Scale, Users, Camera,
  Brain, MapPin, Phone, ChevronRight, Zap, Lock,
  Eye, Bell, ArrowRight, Star, Activity, Globe,
  Heart, Fingerprint, Radio, Siren, Cpu, Wifi,
  CheckCircle, Play, Sparkles, TrendingUp, Target
} from 'lucide-react'
import './LandingPage.css'

const features = [
  {
    icon: AlertTriangle,
    title: 'Smart SOS Alerts',
    desc: 'One-click emergency activation with automatic SMS alerts, live location sharing, and instant calls to trusted contacts. AI detects danger patterns and auto-triggers SOS.',
    color: '#f43f5e',
    gradient: 'linear-gradient(135deg, #f43f5e, #e11d48)',
    link: '/sos',
    stats: '< 3s response'
  },
  {
    icon: Map,
    title: 'Safe Route Navigation',
    desc: 'AI-powered safest route calculation using real-time crime heatmaps, A* pathfinding algorithm, and crowd-sourced danger data. Avoid risky areas automatically.',
    color: '#0ea5e9',
    gradient: 'linear-gradient(135deg, #0ea5e9, #0284c7)',
    link: '/safe-route',
    stats: '1M+ routes mapped'
  },
  {
    icon: Scale,
    title: 'AI Legal Assistant',
    desc: 'Smart chatbot providing instant legal awareness about harassment laws, step-by-step FIR filing guidance, automatic complaint drafting, and women\'s rights information.',
    color: '#f59e0b',
    gradient: 'linear-gradient(135deg, #f59e0b, #d97706)',
    link: '/legal-assistant',
    stats: 'AI Powered'
  },
  {
    icon: Camera,
    title: 'Evidence Capture',
    desc: 'Automatic background video, audio recording, and photo capture during emergencies. All evidence is encrypted with AES-256 and stored securely in the cloud.',
    color: '#10b981',
    gradient: 'linear-gradient(135deg, #10b981, #059669)',
    link: '/evidence',
    stats: 'AES-256 encrypted'
  },
  {
    icon: Users,
    title: 'Community Safety Network',
    desc: 'Crowd-sourced safety intelligence where users report unsafe locations, share real-time danger alerts, and contribute safety tips for community protection.',
    color: '#a855f7',
    gradient: 'linear-gradient(135deg, #a855f7, #7c3aed)',
    link: '/community',
    stats: '5K+ members'
  },
]

const stats = [
  { number: '50K+', label: 'Women Protected', icon: Shield, color: '#a855f7' },
  { number: '1M+', label: 'Routes Analyzed', icon: MapPin, color: '#0ea5e9' },
  { number: '< 3s', label: 'SOS Response', icon: Zap, color: '#f43f5e' },
  { number: '99.9%', label: 'Uptime', icon: Activity, color: '#10b981' },
]

const techHighlights = [
  { icon: Brain, text: 'Predictive AI Danger Detection' },
  { icon: Cpu, text: 'A* Pathfinding Algorithm' },
  { icon: Lock, text: 'End-to-End Encryption' },
  { icon: Wifi, text: 'Real-Time GPS Monitoring' },
  { icon: Fingerprint, text: 'Biometric Authentication' },
  { icon: Radio, text: 'Instant Alert Broadcasting' },
]

const testimonials = [
  { name: 'Ananya S.', role: 'Student, Delhi', text: 'SecureShe\'s safe route feature helped me navigate safely through unfamiliar areas during late nights. The AI warnings saved me multiple times.', rating: 5 },
  { name: 'Priya R.', role: 'Professional, Mumbai', text: 'The legal assistant helped me understand my rights when I faced workplace harassment. The complaint draft feature is incredibly useful.', rating: 5 },
  { name: 'Meera K.', role: 'Journalist, Bengaluru', text: 'As someone who often works late, the SOS feature gives me immense confidence. My family gets instant alerts with my exact location.', rating: 5 },
]

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }
  })
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 }
  }
}

export default function LandingPage() {
  const [activeFeature, setActiveFeature] = useState(0)
  const { scrollYProgress } = useScroll()
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0])
  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.95])

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature(prev => (prev + 1) % features.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="landing">
      {/* ===== HERO SECTION ===== */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />
          <div className="hero-orb hero-orb-3" />
          <div className="hero-particles">
            {[...Array(20)].map((_, i) => (
              <div key={i} className="particle" style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${3 + Math.random() * 4}s`
              }} />
            ))}
          </div>
          <div className="hero-grid-pattern" />
        </div>

        <motion.div className="container hero-content" style={{ opacity: heroOpacity, scale: heroScale }}>
          <motion.div
            className="hero-text"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.div className="hero-badge" variants={fadeUp}>
              <Sparkles size={14} />
              <span>AI-Powered Safety Ecosystem</span>
              <span className="hero-badge-dot" />
            </motion.div>

            <motion.h1 className="hero-title" variants={fadeUp}>
              <span className="hero-title-line1">
                Secure<span className="gradient-text">She</span>
              </span>
              <span className="hero-title-line2">
                Smart Protection
              </span>
              <span className="hero-title-line3">
                for <span className="gradient-text">Women</span>
              </span>
            </motion.h1>

            <motion.p className="hero-desc" variants={fadeUp}>
              Advanced AI-powered platform providing <strong>proactive safety monitoring</strong>, 
              instant emergency response, predictive danger analysis, and comprehensive 
              legal assistance — keeping women safe <strong>24/7</strong>.
            </motion.p>

            <motion.div className="hero-actions" variants={fadeUp}>
              <Link to="/dashboard" className="btn-hero-primary">
                <Shield size={20} />
                <span>Start Protection</span>
                <ArrowRight size={18} />
                <div className="btn-shine" />
              </Link>
              <Link to="/sos" className="btn-hero-danger">
                <Siren size={20} />
                <span>Emergency Help</span>
                <div className="btn-pulse-ring" />
              </Link>
            </motion.div>

            <motion.div className="hero-trust" variants={fadeUp}>
              <div className="trust-avatars">
                {['A','P','M','R','S'].map((letter, i) => (
                  <div key={i} className="trust-avatar" style={{ 
                    background: `hsl(${270 + i * 20}, 70%, ${45 + i * 5}%)`,
                    animationDelay: `${i * 0.1}s`
                  }}>
                    {letter}
                  </div>
                ))}
                <div className="trust-avatar trust-more">+50K</div>
              </div>
              <div className="trust-info">
                <div className="trust-stars">
                  {[1,2,3,4,5].map(i => <Star key={i} size={14} fill="#fbbf24" color="#fbbf24" />)}
                  <span>4.9/5</span>
                </div>
                <span className="trust-text">Trusted by 50,000+ women across India</span>
              </div>
            </motion.div>
          </motion.div>

          <motion.div 
            className="hero-visual"
            initial={{ opacity: 0, x: 50, rotateY: -10 }}
            animate={{ opacity: 1, x: 0, rotateY: 0 }}
            transition={{ delay: 0.4, duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <div className="dashboard-preview">
              <div className="preview-header">
                <div className="preview-dots">
                  <span className="dot-red" /><span className="dot-yellow" /><span className="dot-green" />
                </div>
                <span className="preview-title">
                  <Shield size={12} /> SecureShe Dashboard
                </span>
                <div className="preview-live">
                  <span className="live-dot" /> LIVE
                </div>
              </div>
              <div className="preview-body">
                <div className="preview-status">
                  <div className="status-indicator-hero safe">
                    <div className="status-ring" />
                  </div>
                  <div>
                    <div className="status-label-hero">SAFETY STATUS</div>
                    <div className="status-value-hero">All Clear — You're Safe</div>
                  </div>
                  <div className="status-score">
                    <svg viewBox="0 0 40 40" className="score-ring">
                      <circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
                      <circle cx="20" cy="20" r="16" fill="none" stroke="#34d399" strokeWidth="3" 
                        strokeDasharray="87 100" strokeLinecap="round" transform="rotate(-90 20 20)" />
                    </svg>
                    <span>87</span>
                  </div>
                </div>

                <div className="preview-map-area">
                  <div className="map-glow" />
                  <Globe size={36} className="map-globe-icon" />
                  <div className="map-ping ping-1" />
                  <div className="map-ping ping-2" />
                  <div className="map-ping ping-3" />
                  <span className="map-label-text">Live GPS Tracking Active</span>
                </div>

                <div className="preview-cards-row">
                  <div className="mini-stat-card">
                    <Phone size={14} />
                    <div>
                      <span className="mini-value">3</span>
                      <span className="mini-label">Contacts</span>
                    </div>
                  </div>
                  <div className="mini-stat-card alert-card">
                    <Bell size={14} />
                    <div>
                      <span className="mini-value">SOS</span>
                      <span className="mini-label">Ready</span>
                    </div>
                  </div>
                  <div className="mini-stat-card safe-card">
                    <Lock size={14} />
                    <div>
                      <span className="mini-value">4</span>
                      <span className="mini-label">Evidence</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Badges */}
            <motion.div 
              className="floating-badge badge-ai"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Brain size={16} /> AI Active
            </motion.div>
            <motion.div 
              className="floating-badge badge-encrypted"
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            >
              <Lock size={16} /> Encrypted
            </motion.div>
            <motion.div 
              className="floating-badge badge-live"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
            >
              <Radio size={16} /> Live GPS
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div 
          className="scroll-indicator"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="scroll-mouse">
            <div className="scroll-wheel" />
          </div>
          <span>Scroll to explore</span>
        </motion.div>
      </section>

      {/* ===== STATS BANNER ===== */}
      <section className="stats-banner">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat, i) => {
              const Icon = stat.icon
              return (
                <motion.div
                  key={i}
                  className="stat-item"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <div className="stat-icon-wrap" style={{ background: `${stat.color}15`, color: stat.color }}>
                    <Icon size={22} />
                  </div>
                  <div className="stat-number">{stat.number}</div>
                  <div className="stat-label">{stat.label}</div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ===== FEATURES SECTION ===== */}
      <section className="features-section section" id="features">
        <div className="container">
          <motion.div
            className="section-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <span className="section-badge">
              <Target size={14} />
              Core Features
            </span>
            <h2 className="section-title">
              Complete Safety <span className="gradient-text">Ecosystem</span>
            </h2>
            <p className="section-desc">
              Every tool you need for comprehensive protection, powered by cutting-edge 
              AI technology and real-time monitoring systems.
            </p>
          </motion.div>

          <div className="features-showcase">
            {features.map((feature, i) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.6 }}
                >
                  <Link 
                    to={feature.link} 
                    className={`feature-card-v2 ${activeFeature === i ? 'feature-active' : ''}`}
                    onMouseEnter={() => setActiveFeature(i)}
                  >
                    <div className="feature-card-glow" style={{ background: `${feature.color}08` }} />
                    <div className="feature-card-border" style={{ 
                      background: activeFeature === i ? feature.gradient : 'transparent' 
                    }} />
                    
                    <div className="feature-card-content">
                      <div className="feature-icon-v2" style={{ background: feature.gradient }}>
                        <Icon size={24} />
                      </div>
                      
                      <div className="feature-stats-badge" style={{ 
                        background: `${feature.color}12`, 
                        color: feature.color,
                        border: `1px solid ${feature.color}25`
                      }}>
                        {feature.stats}
                      </div>

                      <h3>{feature.title}</h3>
                      <p>{feature.desc}</p>
                      
                      <span className="feature-cta">
                        Explore feature <ChevronRight size={16} />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ===== TECH HIGHLIGHTS ===== */}
      <section className="tech-section section">
        <div className="container">
          <motion.div
            className="section-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <span className="section-badge">
              <Cpu size={14} />
              Technology
            </span>
            <h2 className="section-title">
              Powered by <span className="gradient-text">Advanced AI</span>
            </h2>
          </motion.div>

          <div className="tech-grid">
            {techHighlights.map((tech, i) => {
              const Icon = tech.icon
              return (
                <motion.div
                  key={i}
                  className="tech-card"
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  whileHover={{ scale: 1.05, y: -4 }}
                >
                  <div className="tech-icon-bg">
                    <Icon size={22} />
                  </div>
                  <span>{tech.text}</span>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ===== SAFETY AWARENESS ===== */}
      <section className="awareness-section section">
        <div className="container">
          <motion.div
            className="section-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <span className="section-badge">
              <Eye size={14} />
              Why It Matters
            </span>
            <h2 className="section-title">
              Women Safety <span className="gradient-text">Statistics</span>
            </h2>
          </motion.div>

          <div className="awareness-grid">
            {[
              { stat: '87%', text: 'of women feel unsafe walking alone at night in urban areas', color: '#f43f5e', icon: AlertTriangle },
              { stat: '70%', text: 'of harassment cases go unreported due to lack of guidance', color: '#f59e0b', icon: Eye },
              { stat: '45%', text: 'reduction in incidents with real-time safety monitoring', color: '#10b981', icon: TrendingUp },
              { stat: '< 5s', text: 'is the critical window for emergency response activation', color: '#0ea5e9', icon: Zap },
            ].map((item, i) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={i}
                  className="awareness-card-v2"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.12 }}
                  whileHover={{ y: -6 }}
                >
                  <div className="awareness-icon" style={{ color: item.color, background: `${item.color}12` }}>
                    <Icon size={22} />
                  </div>
                  <div className="awareness-stat" style={{ color: item.color }}>
                    {item.stat}
                  </div>
                  <p>{item.text}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="how-section section">
        <div className="container">
          <motion.div
            className="section-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <span className="section-badge">
              <Activity size={14} />
              How It Works
            </span>
            <h2 className="section-title">
              Protection in <span className="gradient-text">3 Steps</span>
            </h2>
          </motion.div>

          <div className="steps-grid">
            {[
              { step: '01', title: 'Activate Protection', desc: 'Sign up, configure emergency contacts, set safe zones, and enable AI monitoring with one tap.', icon: Shield, color: '#a855f7' },
              { step: '02', title: 'AI Monitors 24/7', desc: 'Our AI continuously analyzes surroundings, routes, crime patterns, and potential risks using real-time data.', icon: Brain, color: '#0ea5e9' },
              { step: '03', title: 'Instant Response', desc: 'In danger? SOS alerts, evidence capture, emergency calls, and location sharing activate automatically.', icon: Zap, color: '#f43f5e' },
            ].map((item, i) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={i}
                  className="step-card-v2"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                >
                  <div className="step-number-v2" style={{ color: `${item.color}25` }}>{item.step}</div>
                  <div className="step-icon-v2" style={{ background: `${item.color}`, boxShadow: `0 0 40px ${item.color}40` }}>
                    <Icon size={28} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                  {i < 2 && <div className="step-connector-v2" />}
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section className="testimonials-section section">
        <div className="container">
          <motion.div
            className="section-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <span className="section-badge">
              <Heart size={14} />
              Testimonials
            </span>
            <h2 className="section-title">
              Stories of <span className="gradient-text">Safety</span>
            </h2>
          </motion.div>

          <div className="testimonials-grid">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                className="testimonial-card"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                whileHover={{ y: -4 }}
              >
                <div className="testimonial-stars">
                  {[...Array(t.rating)].map((_, j) => (
                    <Star key={j} size={14} fill="#fbbf24" color="#fbbf24" />
                  ))}
                </div>
                <p className="testimonial-text">"{t.text}"</p>
                <div className="testimonial-author">
                  <div className="testimonial-avatar" style={{ background: `hsl(${270 + i * 40}, 60%, 50%)` }}>
                    {t.name[0]}
                  </div>
                  <div>
                    <span className="testimonial-name">{t.name}</span>
                    <span className="testimonial-role">{t.role}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="cta-section section">
        <div className="container">
          <motion.div
            className="cta-card-v2"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="cta-bg-effects">
              <div className="cta-orb cta-orb-1" />
              <div className="cta-orb cta-orb-2" />
            </div>
            <div className="cta-content">
              <motion.div
                className="cta-icon"
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                <Shield size={48} />
              </motion.div>
              <h2>Start Your Safety Journey <span className="gradient-text">Today</span></h2>
              <p>
                Join thousands of women who trust SecureShe for their daily safety. 
                Free to use, always available, powered by advanced AI.
              </p>
              <div className="cta-buttons">
                <Link to="/dashboard" className="btn-hero-primary">
                  <Shield size={20} />
                  Get Started Free
                  <ArrowRight size={18} />
                  <div className="btn-shine" />
                </Link>
                <Link to="/community" className="btn-hero-secondary">
                  <Users size={20} />
                  Join Community
                </Link>
              </div>
              <div className="cta-features">
                {['Free Forever', 'No Ads', '24/7 AI Protection', 'End-to-End Encrypted'].map((f, i) => (
                  <span key={i} className="cta-feature-tag">
                    <CheckCircle size={14} /> {f}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
