import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Mail, Lock, Eye, EyeOff, Shield, ArrowRight,
  Chrome, Phone, User, AlertTriangle
} from 'lucide-react'
import './Login.css'

export default function Login() {
  const [isRegister, setIsRegister] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', phone: '', emergencyContact: ''
  })

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="login-orb login-orb-1" />
        <div className="login-orb login-orb-2" />
      </div>
      <div className="container login-container">
        <motion.div
          className="login-card glass-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="login-header">
            <div className="login-logo">
              <Shield size={28} />
            </div>
            <h1>{isRegister ? 'Create Account' : 'Welcome Back'}</h1>
            <p>{isRegister ? 'Join SecureShe for 24/7 AI-powered protection' : 'Sign in to access your safety dashboard'}</p>
          </div>

          <form className="login-form">
            {isRegister && (
              <div className="form-group">
                <label><User size={14} /> Full Name</label>
                <input type="text" name="name" placeholder="Enter your full name" value={formData.name} onChange={handleChange} />
              </div>
            )}
            
            <div className="form-group">
              <label><Mail size={14} /> Email</label>
              <input type="email" name="email" placeholder="Enter your email" value={formData.email} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label><Lock size={14} /> Password</label>
              <div className="password-wrapper">
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  name="password" 
                  placeholder="Enter your password" 
                  value={formData.password} 
                  onChange={handleChange} 
                />
                <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {isRegister && (
              <>
                <div className="form-group">
                  <label><Phone size={14} /> Phone Number</label>
                  <input type="tel" name="phone" placeholder="+91 XXXXX XXXXX" value={formData.phone} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label><AlertTriangle size={14} /> Emergency Contact</label>
                  <input type="tel" name="emergencyContact" placeholder="Emergency contact number" value={formData.emergencyContact} onChange={handleChange} />
                </div>
              </>
            )}

            <Link to="/dashboard">
              <button type="button" className="btn-primary login-submit">
                {isRegister ? 'Create Account' : 'Sign In'}
                <ArrowRight size={18} />
              </button>
            </Link>

            <div className="login-divider">
              <span>or continue with</span>
            </div>

            <button type="button" className="google-btn">
              <Chrome size={20} />
              Continue with Google
            </button>
          </form>

          <div className="login-footer">
            <p>
              {isRegister ? 'Already have an account?' : 'Don\'t have an account?'}
              <button onClick={() => setIsRegister(!isRegister)} className="switch-btn">
                {isRegister ? 'Sign In' : 'Register'}
              </button>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
