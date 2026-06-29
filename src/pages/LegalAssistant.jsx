import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Scale, Send, Bot, User, BookOpen, FileText, Shield,
  AlertTriangle, ChevronRight, HelpCircle, Gavel, Heart,
  MessageSquare, Sparkles, Copy, ThumbsUp
} from 'lucide-react'
import './LegalAssistant.css'

const quickTopics = [
  { label: 'Sexual Harassment Laws', icon: Shield },
  { label: 'How to File an FIR', icon: FileText },
  { label: 'Domestic Violence Act', icon: Heart },
  { label: 'Workplace Harassment', icon: AlertTriangle },
  { label: 'Cyber Crime Against Women', icon: HelpCircle },
  { label: 'Women\'s Rights Overview', icon: Gavel },
]

const initialMessages = [
  {
    role: 'assistant',
    content: `Hello! I'm **SecureShe Legal AI Assistant** 🛡️\n\nI'm here to help you understand your legal rights, guide you through filing complaints, and provide information about women's safety laws in India.\n\nHere's what I can help you with:\n• **Legal awareness** about harassment, domestic violence, and workplace safety laws\n• **Step-by-step guidance** on how to file FIRs and complaints\n• **Draft complaint letters** automatically\n• **Explain your rights** under various protection acts\n\nWhat would you like to know?`,
    time: 'Now'
  }
]

const aiResponses = {
  'sexual harassment laws': `## Sexual Harassment Laws in India 🇮🇳

The **Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013** (POSH Act) is the primary legislation.

### Key Points:
1. **Section 354A IPC** — Sexual harassment is a criminal offense punishable by up to 3 years imprisonment
2. **Section 354B IPC** — Assault/force to disrobe a woman: 3-7 years imprisonment
3. **Section 354C IPC** — Voyeurism: 1-3 years on first conviction
4. **Section 354D IPC** — Stalking: up to 3 years imprisonment

### Your Rights:
- Every workplace with 10+ employees must have an **Internal Complaints Committee (ICC)**
- You have the right to file a complaint within **3 months** of the incident
- The employer must complete inquiry within **90 days**
- Your identity must be kept **confidential**

### How to Report:
1. Report to your organization's ICC
2. File an FIR at the nearest police station
3. Contact the **Women's Helpline: 1091**

Would you like me to help you draft a complaint?`,

  'how to file an fir': `## How to File an FIR — Step by Step 📋

### What is an FIR?
A **First Information Report (FIR)** is the first step in the criminal justice process. Filing an FIR is your legal right.

### Step-by-Step Process:

**Step 1:** Visit the nearest police station (ideally where the incident occurred)

**Step 2:** Speak to the officer on duty and narrate the incident

**Step 3:** The police **must** register your FIR — it's a **zero FIR** system, meaning any station must accept it

**Step 4:** Get your FIR copy (it's your right to receive it **free of charge**)

**Step 5:** Note down the FIR number for future reference

### Important Rights:
- ✅ You **cannot be refused** an FIR registration
- ✅ A **woman officer** must record your statement in cases of sexual offenses
- ✅ You can file a **complaint by email or post** if unable to visit
- ✅ You can seek help from the **NCW (National Commission for Women)**

### If Police Refuse:
- Send a written complaint to the **Superintendent of Police (SP)**
- Contact **NCW Helpline: 7827-170-170**
- File a complaint on the **NCW website**

Would you like me to draft an FIR complaint letter for you?`,

  'default': `Thank you for your question. Here's what I can share:

This is an important topic related to women's safety and legal rights. I recommend:

1. **Document everything** — Keep records of any incidents including dates, times, and witnesses
2. **Know your helplines** — Women Helpline (1091), Police (100), NCW (7827-170-170)
3. **Seek legal counsel** — Consider consulting with a lawyer who specializes in women's rights
4. **File reports early** — Timely reporting strengthens your case

Would you like me to provide more specific information on any particular aspect?`
}

export default function LegalAssistant() {
  const [messages, setMessages] = useState(initialMessages)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = (text) => {
    const userMsg = text || input
    if (!userMsg.trim()) return

    setMessages(prev => [...prev, {
      role: 'user',
      content: userMsg,
      time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    }])
    setInput('')
    setIsTyping(true)

    // Simulate AI response
    setTimeout(() => {
      const lowerMsg = userMsg.toLowerCase()
      let response = aiResponses.default
      for (const [key, val] of Object.entries(aiResponses)) {
        if (key !== 'default' && lowerMsg.includes(key)) {
          response = val
          break
        }
      }

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response,
        time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      }])
      setIsTyping(false)
    }, 1500)
  }

  return (
    <div className="legal-page">
      <div className="container">
        <motion.div
          className="legal-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1><Scale size={28} /> AI Legal Assistant</h1>
          <p>Get instant legal guidance on women's rights, harassment laws, and complaint procedures</p>
        </motion.div>

        <div className="legal-layout">
          {/* Chat Area */}
          <motion.div
            className="chat-container glass-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="chat-header">
              <div className="chat-ai-info">
                <div className="chat-ai-avatar">
                  <Bot size={22} />
                </div>
                <div>
                  <span className="chat-ai-name">SecureShe Legal AI</span>
                  <span className="chat-ai-status">
                    <span className="status-dot safe" /> Online — Powered by AI
                  </span>
                </div>
              </div>
              <div className="chat-badge">
                <Sparkles size={14} />
                AI Powered
              </div>
            </div>

            <div className="chat-messages">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  className={`chat-message ${msg.role}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <div className="message-avatar">
                    {msg.role === 'assistant' ? <Bot size={18} /> : <User size={18} />}
                  </div>
                  <div className="message-bubble">
                    <div className="message-content" dangerouslySetInnerHTML={{
                      __html: msg.content
                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                        .replace(/## (.*?)\\n|## (.*?)\n/g, '<h3>$1$2</h3>')
                        .replace(/### (.*?)\\n|### (.*?)\n/g, '<h4>$1$2</h4>')
                        .replace(/\n/g, '<br/>')
                        .replace(/- ✅/g, '<br/>✅')
                        .replace(/•/g, '<br/>•')
                    }} />
                    <div className="message-footer">
                      <span className="message-time">{msg.time}</span>
                      {msg.role === 'assistant' && (
                        <div className="message-actions">
                          <button title="Copy"><Copy size={12} /></button>
                          <button title="Helpful"><ThumbsUp size={12} /></button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
              {isTyping && (
                <div className="chat-message assistant">
                  <div className="message-avatar"><Bot size={18} /></div>
                  <div className="message-bubble typing-bubble">
                    <div className="typing-indicator">
                      <span /><span /><span />
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="chat-input-area">
              <div className="chat-input-wrapper">
                <input
                  type="text"
                  placeholder="Ask about your legal rights..."
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage()}
                />
                <button
                  className="chat-send-btn"
                  onClick={() => sendMessage()}
                  disabled={!input.trim()}
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>

          {/* Sidebar */}
          <motion.div
            className="legal-sidebar"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="glass-card">
              <h3 className="card-title"><BookOpen size={18} /> Quick Topics</h3>
              <div className="topics-list">
                {quickTopics.map((topic, i) => {
                  const Icon = topic.icon
                  return (
                    <button
                      key={i}
                      className="topic-btn"
                      onClick={() => sendMessage(topic.label)}
                    >
                      <Icon size={16} />
                      <span>{topic.label}</span>
                      <ChevronRight size={14} className="topic-arrow" />
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="glass-card">
              <h3 className="card-title"><Gavel size={18} /> Pro Bono Legal Aid</h3>
              <p className="sidebar-desc">
                Free legal assistance is available through these verified organizations:
              </p>
              <div className="lawyer-preview">
                {[
                  { name: 'DLSA (District Legal Services Authority)', spec: 'Free legal aid for women — Dial 1516', contact: '1516', verified: true },
                  { name: 'National Commission for Women (NCW)', spec: 'Women complaints & legal help', contact: '7827-170-170', verified: true },
                  { name: 'Human Rights Law Network (HRLN)', spec: 'Pro bono litigation for women', contact: 'hrln.org', verified: true },
                  { name: 'Majlis Legal Centre, Mumbai', spec: 'Free legal aid for domestic violence', contact: '022-2686-2930', verified: true },
                  { name: 'Lawyers Collective', spec: "Womens rights and gender justice", contact: 'lawyerscollective.org', verified: true },
                ].map((lawyer, i) => (
                  <div key={i} className="lawyer-item">
                    <div className="lawyer-avatar">{lawyer.name[0]}</div>
                    <div>
                      <span className="lawyer-name">{lawyer.name}</span>
                      <span className="lawyer-spec">{lawyer.spec}</span>
                      <span className="lawyer-contact">📞 {lawyer.contact}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
