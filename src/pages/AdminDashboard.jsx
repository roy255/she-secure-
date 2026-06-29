import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, Users, Shield, AlertTriangle, Scale,
  CheckCircle, XCircle, Clock, Eye, TrendingUp, Activity,
  Bell, BarChart3, MapPin, Settings, FileText, Gavel
} from 'lucide-react'
import './AdminDashboard.css'

const pendingLawyers = [
  { id: 1, name: 'Adv. Kavita Singh', barId: 'BAR-MH-2019-4521', specialization: 'Family Law', applied: '2 days ago' },
  { id: 2, name: 'Adv. Deepa Nair', barId: 'BAR-KA-2021-7832', specialization: 'Criminal Law', applied: '3 days ago' },
  { id: 3, name: 'Adv. Sunita Rao', barId: 'BAR-DL-2018-3145', specialization: 'Cyber Crime', applied: '5 days ago' },
]

const recentReports = [
  { id: 1, type: 'SOS', user: 'Ananya M.', location: 'MG Road, Bengaluru', time: '15 min ago', status: 'active', severity: 'high' },
  { id: 2, type: 'Report', user: 'Priya R.', location: 'Park Street, Kolkata', time: '45 min ago', status: 'resolved', severity: 'medium' },
  { id: 3, type: 'SOS', user: 'Meera K.', location: 'Connaught Place, Delhi', time: '2 hours ago', status: 'resolved', severity: 'high' },
  { id: 4, type: 'Report', user: 'Riya S.', location: 'Anna Nagar, Chennai', time: '4 hours ago', status: 'reviewing', severity: 'low' },
]

const systemAlerts = [
  { text: 'High SOS activity detected in South Delhi region', type: 'danger', time: '10 min ago' },
  { text: 'New lawyer verification requests pending (3)', type: 'warning', time: '30 min ago' },
  { text: 'System uptime: 99.98% — all services operational', type: 'safe', time: '1 hour ago' },
  { text: 'Community report surge in Mumbai area', type: 'warning', time: '2 hours ago' },
]

const adminStats = [
  { label: 'Total Users', value: '52,847', change: '+12%', icon: Users, color: '#8b5cf6' },
  { label: 'Active SOS', value: '3', change: '', icon: AlertTriangle, color: '#f43f5e' },
  { label: 'Reports Today', value: '127', change: '+8%', icon: FileText, color: '#0ea5e9' },
  { label: 'Verified Lawyers', value: '284', change: '+5', icon: Gavel, color: '#10b981' },
]

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview')

  const tabs = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'lawyers', label: 'Lawyer Verification', icon: Scale },
    { key: 'reports', label: 'Emergency Reports', icon: AlertTriangle },
    { key: 'alerts', label: 'System Alerts', icon: Bell },
    { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  ]

  return (
    <div className="admin-page">
      <div className="container">
        <motion.div className="admin-header" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1><Settings size={28} /> Admin Dashboard</h1>
          <p>System management, lawyer verification, and safety analytics</p>
        </motion.div>

        {/* Tabs */}
        <div className="admin-tabs">
          {tabs.map(tab => {
            const Icon = tab.icon
            return (
              <button
                key={tab.key}
                className={`admin-tab ${activeTab === tab.key ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Stats */}
        <motion.div className="admin-stats" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
          {adminStats.map((stat, i) => {
            const Icon = stat.icon
            return (
              <div key={i} className="admin-stat-card glass-card">
                <div className="admin-stat-icon" style={{ background: `${stat.color}15`, color: stat.color }}>
                  <Icon size={22} />
                </div>
                <div>
                  <span className="admin-stat-value">{stat.value}</span>
                  <span className="admin-stat-label">{stat.label}</span>
                </div>
                {stat.change && (
                  <span className="admin-stat-change" style={{ color: '#10b981' }}>
                    <TrendingUp size={14} /> {stat.change}
                  </span>
                )}
              </div>
            )
          })}
        </motion.div>

        <div className="admin-grid">
          {/* Lawyer Verification */}
          <motion.div className="glass-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="card-title-row">
              <h3 className="card-title"><Scale size={18} /> Pending Lawyer Verification</h3>
              <span className="badge badge-warning">{pendingLawyers.length} pending</span>
            </div>
            <div className="lawyer-verification-list">
              {pendingLawyers.map(lawyer => (
                <div key={lawyer.id} className="lawyer-verify-item">
                  <div className="lawyer-verify-info">
                    <span className="lawyer-verify-name">{lawyer.name}</span>
                    <span className="lawyer-verify-detail">
                      Bar ID: {lawyer.barId} • {lawyer.specialization} • Applied {lawyer.applied}
                    </span>
                  </div>
                  <div className="lawyer-verify-actions">
                    <button className="verify-btn approve" title="Approve">
                      <CheckCircle size={18} />
                    </button>
                    <button className="verify-btn reject" title="Reject">
                      <XCircle size={18} />
                    </button>
                    <button className="verify-btn view" title="View Details">
                      <Eye size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Emergency Reports */}
          <motion.div className="glass-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <h3 className="card-title"><AlertTriangle size={18} /> Recent Emergency Reports</h3>
            <div className="reports-table">
              {recentReports.map(report => (
                <div key={report.id} className="report-row-admin">
                  <div className={`report-severity ${report.severity}`} />
                  <div className="report-row-info">
                    <span className="report-row-type">
                      {report.type === 'SOS' && <AlertTriangle size={14} />}
                      {report.type}
                    </span>
                    <span className="report-row-user">{report.user}</span>
                  </div>
                  <span className="report-row-location">
                    <MapPin size={12} /> {report.location}
                  </span>
                  <span className="report-row-time">
                    <Clock size={12} /> {report.time}
                  </span>
                  <span className={`report-status ${report.status}`}>
                    {report.status === 'active' && <span className="status-dot danger" />}
                    {report.status === 'resolved' && <CheckCircle size={12} />}
                    {report.status === 'reviewing' && <Clock size={12} />}
                    {report.status}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* System Alerts */}
          <motion.div className="glass-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <h3 className="card-title"><Bell size={18} /> System Alerts</h3>
            <div className="system-alerts-list">
              {systemAlerts.map((alert, i) => (
                <div key={i} className={`system-alert alert-${alert.type}`}>
                  <div className={`alert-dot ${alert.type}`} />
                  <div className="system-alert-content">
                    <span>{alert.text}</span>
                    <span className="system-alert-time">{alert.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Analytics Summary */}
          <motion.div className="glass-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <h3 className="card-title"><BarChart3 size={18} /> Safety Analytics</h3>
            <div className="analytics-bars">
              {[
                { label: 'Mon', value: 45 },
                { label: 'Tue', value: 62 },
                { label: 'Wed', value: 38 },
                { label: 'Thu', value: 71 },
                { label: 'Fri', value: 85 },
                { label: 'Sat', value: 55 },
                { label: 'Sun', value: 42 },
              ].map((d, i) => (
                <div key={i} className="analytics-bar-group">
                  <div className="analytics-bar-track">
                    <motion.div
                      className="analytics-bar-fill"
                      initial={{ height: 0 }}
                      animate={{ height: `${d.value}%` }}
                      transition={{ delay: 0.3 + i * 0.08, duration: 0.5 }}
                    />
                  </div>
                  <span className="analytics-bar-label">{d.label}</span>
                </div>
              ))}
            </div>
            <div className="analytics-legend">
              <span><Activity size={14} /> SOS activations this week</span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
