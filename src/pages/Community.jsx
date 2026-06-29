import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Users, MapPin, AlertTriangle, MessageSquare, ThumbsUp,
  Clock, Plus, Filter, TrendingUp, Shield, Eye, Heart,
  CheckCircle, Flag, ChevronRight, Star, Bell, X, Send
} from 'lucide-react'
import './Community.css'

const defaultReports = [
  {
    id: 1, user: 'Ananya M.', avatar: 'A', type: 'danger',
    location: 'MG Road, Bengaluru',
    title: 'Poorly lit area near underpass',
    description: 'The stretch near MG Road underpass has broken streetlights. Very dark after 7 PM. Avoid if walking alone. Called BBMP helpline (080-22660000) to report.',
    upvotes: 24, comments: [
      { user: 'Sneha K.', text: 'Can confirm, walked through yesterday. Very unsafe.', time: '10 min ago' },
      { user: 'Divya P.', text: 'BBMP said they will fix in 2 days.', time: '5 min ago' },
    ], verified: true, time: Date.now() - 15 * 60000,
  },
  {
    id: 2, user: 'Priya R.', avatar: 'P', type: 'warning',
    location: 'Park Street, Kolkata',
    title: 'Suspicious activity near parking lot',
    description: 'Multiple reports of eve-teasing near the parking area behind Park Street mall. Police patrol increased after complaints. Best to go in groups after dark.',
    upvotes: 18, comments: [
      { user: 'Ritika S.', text: 'I reported to Kolkata Police via their app. Case #KP2026-1847', time: '45 min ago' },
    ], verified: false, time: Date.now() - 60 * 60000,
  },
  {
    id: 3, user: 'Meera S.', avatar: 'M', type: 'safe',
    location: 'Koramangala, Bengaluru',
    title: 'New CCTV installation on 80 Feet Road',
    description: 'Great news! The local council has installed 15 new CCTV cameras along 80 Feet Road. Feels much safer now. Police helpline confirmed coverage is 24/7.',
    upvotes: 45, comments: [
      { user: 'Kavitha N.', text: 'Finally! This road was so scary at night.', time: '2 hours ago' },
    ], verified: true, time: Date.now() - 3 * 3600000,
  },
  {
    id: 4, user: 'Riya K.', avatar: 'R', type: 'tip',
    location: 'General',
    title: 'Always share live location when traveling alone',
    description: 'When traveling alone, especially at night, always share your live location with at least 2 trusted contacts. Use SecureShe for automatic sharing! Also keep Women Helpline 1091 on speed dial.',
    upvotes: 67, comments: [], verified: true, time: Date.now() - 5 * 3600000,
  },
  {
    id: 5, user: 'Neha D.', avatar: 'N', type: 'danger',
    location: 'Chandni Chowk, Delhi',
    title: 'Chain snatching incidents reported',
    description: 'Multiple chain snatching incidents in the Chandni Chowk area this week. Police have been notified. Avoid wearing jewelry in crowded areas. Emergency? Call Delhi Police: 100 or Women Helpline: 1091.',
    upvotes: 34, comments: [
      { user: 'Pooja M.', text: 'My friend was a victim last Tuesday. Filed FIR at Kotwali PS.', time: '3 hours ago' },
    ], verified: true, time: Date.now() - 2 * 3600000,
  },
  {
    id: 6, user: 'Fatima A.', avatar: 'F', type: 'safe',
    location: 'Jubilee Hills, Hyderabad',
    title: 'New women-only police patrol deployed',
    description: 'Hyderabad Police has deployed SHE Teams (dedicated women safety patrol) in Jubilee Hills & Banjara Hills area. Report issues via WhatsApp: 9490617444 or Dial 100.',
    upvotes: 89, comments: [
      { user: 'Lakshmi R.', text: 'SHE Teams are doing amazing work!', time: '1 hour ago' },
    ], verified: true, time: Date.now() - 4 * 3600000,
  },
]

const safetyTips = [
  'Women Helpline (All India): 1091',
  'Police Emergency: 100',
  'NCW Helpline: 7827-170-170',
  'Cyber Crime: cybercrime.gov.in',
  'Keep emergency contacts on speed dial',
  'Share live location when traveling alone at night',
]

export default function Community() {
  const [reports, setReports] = useState(() => {
    const saved = localStorage.getItem('secureshe_community')
    return saved ? JSON.parse(saved) : defaultReports
  })
  const [activeFilter, setActiveFilter] = useState('all')
  const [showReportModal, setShowReportModal] = useState(false)
  const [showComments, setShowComments] = useState(null)
  const [commentText, setCommentText] = useState('')
  const [newReport, setNewReport] = useState({ location: '', type: 'warning', title: '', description: '' })

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('secureshe_community', JSON.stringify(reports))
  }, [reports])

  const filters = [
    { key: 'all', label: 'All Reports', count: reports.length },
    { key: 'danger', label: 'Danger', count: reports.filter(r => r.type === 'danger').length },
    { key: 'warning', label: 'Warnings', count: reports.filter(r => r.type === 'warning').length },
    { key: 'safe', label: 'Safe Updates', count: reports.filter(r => r.type === 'safe').length },
    { key: 'tip', label: 'Tips', count: reports.filter(r => r.type === 'tip').length },
  ]

  const filtered = activeFilter === 'all' ? reports : reports.filter(r => r.type === activeFilter)

  const getTypeStyles = (type) => {
    switch(type) {
      case 'danger': return { bg: 'rgba(225, 29, 72, 0.1)', color: '#fb7185', border: 'rgba(225, 29, 72, 0.2)', label: '⚠️ Danger Alert', icon: '🔴' }
      case 'warning': return { bg: 'rgba(245, 158, 11, 0.1)', color: '#fbbf24', border: 'rgba(245, 158, 11, 0.2)', label: '⚡ Warning', icon: '🟡' }
      case 'safe': return { bg: 'rgba(16, 185, 129, 0.1)', color: '#34d399', border: 'rgba(16, 185, 129, 0.2)', label: '✅ Safe Update', icon: '🟢' }
      case 'tip': return { bg: 'rgba(124, 58, 237, 0.1)', color: '#c084fc', border: 'rgba(124, 58, 237, 0.2)', label: '💡 Safety Tip', icon: '🟣' }
      default: return { bg: 'transparent', color: 'inherit', border: 'transparent', label: '', icon: '' }
    }
  }

  const getTimeAgo = (timestamp) => {
    const diff = Date.now() - timestamp
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins} min ago`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
    return `${Math.floor(hours / 24)} day${Math.floor(hours / 24) > 1 ? 's' : ''} ago`
  }

  const toggleUpvote = (id) => {
    setReports(prev => prev.map(r => r.id === id ? { ...r, upvotes: r.upvotes + 1 } : r))
  }

  const addComment = (id) => {
    if (!commentText.trim()) return
    setReports(prev => prev.map(r => r.id === id ? {
      ...r,
      comments: [...r.comments, { user: 'You', text: commentText, time: 'Just now' }]
    } : r))
    setCommentText('')
  }

  const submitReport = () => {
    if (!newReport.title || !newReport.description) return
    const report = {
      id: Date.now(),
      user: 'You',
      avatar: 'Y',
      type: newReport.type,
      location: newReport.location || 'Your Area',
      title: newReport.title,
      description: newReport.description,
      upvotes: 0,
      comments: [],
      verified: false,
      time: Date.now(),
    }
    setReports(prev => [report, ...prev])
    setNewReport({ location: '', type: 'warning', title: '', description: '' })
    setShowReportModal(false)
  }

  return (
    <div className="community-page">
      <div className="container">
        <motion.div className="community-header" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div>
            <h1><Users size={28} /> Community Safety Network</h1>
            <p>Crowd-sourced safety reports from {reports.length} contributors across India</p>
          </div>
          <button className="btn-primary" onClick={() => setShowReportModal(true)}>
            <Plus size={18} /> Report Location
          </button>
        </motion.div>

        <div className="community-layout">
          <div className="community-feed">
            {/* Filters */}
            <div className="feed-filters">
              {filters.map(f => (
                <button
                  key={f.key}
                  className={`filter-btn ${activeFilter === f.key ? 'active' : ''}`}
                  onClick={() => setActiveFilter(f.key)}
                >
                  {f.label} <span className="filter-count">{f.count}</span>
                </button>
              ))}
            </div>

            {/* Reports */}
            <div className="reports-list">
              {filtered.map((report, i) => {
                const typeStyle = getTypeStyles(report.type)
                return (
                  <motion.div
                    key={report.id}
                    className="report-card glass-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                  >
                    <div className="report-header">
                      <div className="report-user">
                        <div className="report-avatar" style={{ background: `hsl(${report.id * 47}, 60%, 50%)` }}>
                          {report.avatar}
                        </div>
                        <div>
                          <span className="report-username">
                            {report.user}
                            {report.verified && <CheckCircle size={14} className="verified-icon" />}
                          </span>
                          <span className="report-time">
                            <Clock size={12} /> {getTimeAgo(report.time)}
                          </span>
                        </div>
                      </div>
                      <span className="report-type-badge" style={{
                        background: typeStyle.bg, color: typeStyle.color,
                        border: `1px solid ${typeStyle.border}`
                      }}>
                        {typeStyle.label}
                      </span>
                    </div>

                    <h3 className="report-title">{report.title}</h3>
                    <p className="report-desc">{report.description}</p>

                    {report.location !== 'General' && (
                      <div className="report-location">
                        <MapPin size={14} />
                        <span>{report.location}</span>
                      </div>
                    )}

                    <div className="report-actions">
                      <button className="report-action-btn" onClick={() => toggleUpvote(report.id)}>
                        <ThumbsUp size={16} />
                        <span>{report.upvotes}</span>
                      </button>
                      <button className="report-action-btn" onClick={() => setShowComments(showComments === report.id ? null : report.id)}>
                        <MessageSquare size={16} />
                        <span>{report.comments.length}</span>
                      </button>
                    </div>

                    {/* Comments Section */}
                    {showComments === report.id && (
                      <div className="comments-section">
                        {report.comments.length > 0 ? (
                          report.comments.map((c, ci) => (
                            <div key={ci} className="comment-item">
                              <strong>{c.user}</strong>
                              <span className="comment-text">{c.text}</span>
                              <span className="comment-time">{c.time}</span>
                            </div>
                          ))
                        ) : (
                          <p className="no-comments">No comments yet. Be the first!</p>
                        )}
                        <div className="comment-input-row">
                          <input
                            type="text"
                            placeholder="Add a comment..."
                            value={commentText}
                            onChange={e => setCommentText(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && addComment(report.id)}
                          />
                          <button onClick={() => addComment(report.id)}><Send size={16} /></button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )
              })}
            </div>
          </div>

          {/* Sidebar */}
          <div className="community-sidebar">
            <div className="glass-card">
              <h3 className="card-title"><TrendingUp size={18} /> Live Stats</h3>
              <div className="community-stats">
                <div className="comm-stat">
                  <span className="comm-stat-number">{reports.length}</span>
                  <span className="comm-stat-label">Active Reports</span>
                </div>
                <div className="comm-stat">
                  <span className="comm-stat-number">{reports.filter(r => r.type === 'danger').length}</span>
                  <span className="comm-stat-label">Danger Alerts</span>
                </div>
                <div className="comm-stat">
                  <span className="comm-stat-number">{reports.reduce((a, r) => a + r.upvotes, 0)}</span>
                  <span className="comm-stat-label">Total Upvotes</span>
                </div>
              </div>
            </div>

            <div className="glass-card">
              <h3 className="card-title"><Shield size={18} /> Emergency Helplines</h3>
              <div className="helpline-list">
                {safetyTips.map((tip, i) => (
                  <div key={i} className="tip-item">
                    <Star size={14} className="tip-star" />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card">
              <h3 className="card-title"><Bell size={18} /> Recent Activity</h3>
              <div className="recent-activity">
                {reports.slice(0, 3).map((r, i) => (
                  <div key={i} className="activity-item">
                    <span className="activity-dot" style={{ background: getTypeStyles(r.type).color }} />
                    <div>
                      <span className="activity-text">{r.user}: {r.title.slice(0, 35)}...</span>
                      <span className="activity-time">{getTimeAgo(r.time)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Report Modal */}
        {showReportModal && (
          <div className="modal-overlay" onClick={() => setShowReportModal(false)}>
            <motion.div
              className="modal glass-card"
              onClick={e => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className="modal-header">
                <h2><Flag size={22} /> Report Unsafe Location</h2>
                <button onClick={() => setShowReportModal(false)}><X size={22} /></button>
              </div>
              <form className="modal-form" onSubmit={e => { e.preventDefault(); submitReport() }}>
                <div className="form-group">
                  <label>Location *</label>
                  <input type="text" placeholder="e.g. MG Road, Bengaluru" value={newReport.location}
                    onChange={e => setNewReport(p => ({ ...p, location: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label>Report Type</label>
                  <select value={newReport.type} onChange={e => setNewReport(p => ({ ...p, type: e.target.value }))}>
                    <option value="danger">⚠️ Danger Alert</option>
                    <option value="warning">⚡ Warning</option>
                    <option value="safe">✅ Safe Update</option>
                    <option value="tip">💡 Safety Tip</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Title *</label>
                  <input type="text" placeholder="Brief title for the report" value={newReport.title}
                    onChange={e => setNewReport(p => ({ ...p, title: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label>Description *</label>
                  <textarea rows="4" placeholder="Describe the situation in detail..." value={newReport.description}
                    onChange={e => setNewReport(p => ({ ...p, description: e.target.value }))} required />
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  <Send size={16} /> Submit Report
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  )
}
