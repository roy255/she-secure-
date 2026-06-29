import { Link } from 'react-router-dom'
import { Shield, Heart, Mail, Phone, MapPin, Github, Twitter, Instagram } from 'lucide-react'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-glow" />
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo">
              <div className="brand-icon">
                <Shield size={22} />
              </div>
              <span className="brand-text">
                Secure<span className="brand-accent">She</span>
              </span>
            </div>
            <p className="footer-desc">
              AI-powered safety ecosystem designed to protect, empower, and provide 
              real-time security solutions for women everywhere.
            </p>
            <div className="footer-socials">
              <a href="#" className="social-link"><Twitter size={18} /></a>
              <a href="#" className="social-link"><Instagram size={18} /></a>
              <a href="#" className="social-link"><Github size={18} /></a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Platform</h4>
            <Link to="/dashboard">Safety Dashboard</Link>
            <Link to="/sos">Emergency SOS</Link>
            <Link to="/safe-route">Safe Routes</Link>
            <Link to="/evidence">Evidence Capture</Link>
          </div>

          <div className="footer-col">
            <h4>Resources</h4>
            <Link to="/legal-assistant">Legal Assistant</Link>
            <Link to="/community">Community</Link>
            <a href="#">Safety Tips</a>
            <a href="#">Help Center</a>
          </div>

          <div className="footer-col">
            <h4>Contact</h4>
            <a href="mailto:help@secureshe.ai" className="contact-item">
              <Mail size={14} /> help@secureshe.ai
            </a>
            <a href="tel:+911091" className="contact-item">
              <Phone size={14} /> Women Helpline: 1091
            </a>
            <a href="#" className="contact-item">
              <MapPin size={14} /> India
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 SecureShe. All rights reserved.</p>
          <p className="footer-heart">
            Made with <Heart size={14} className="heart-icon" /> for women's safety
          </p>
        </div>
      </div>
    </footer>
  )
}
