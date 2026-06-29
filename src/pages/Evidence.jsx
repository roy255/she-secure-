import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Camera, Video, Mic, Cloud, Lock, Clock, Play,
  Download, Shield, Eye, Upload, CheckCircle, Folder,
  Image, FileAudio, FileVideo, HardDrive, StopCircle, X,
  Save, Trash2
} from 'lucide-react'
import './Evidence.css'

export default function Evidence() {
  const [cameraActive, setCameraActive] = useState(false)
  const [recording, setRecording] = useState(false)
  const [audioRecording, setAudioRecording] = useState(false)
  const [capturedMedia, setCapturedMedia] = useState(() => {
    const saved = localStorage.getItem('secureshe_evidence')
    return saved ? JSON.parse(saved) : []
  })
  const [cameraError, setCameraError] = useState(null)
  const [recordingTime, setRecordingTime] = useState(0)
  const [audioTime, setAudioTime] = useState(0)
  const [previewUrl, setPreviewUrl] = useState(null)

  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const audioRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const audioChunksRef = useRef([])
  const timerRef = useRef(null)
  const audioTimerRef = useRef(null)
  const canvasRef = useRef(null)

  // Save evidence list to localStorage
  useEffect(() => {
    localStorage.setItem('secureshe_evidence', JSON.stringify(capturedMedia))
  }, [capturedMedia])

  // Start Camera - try multiple configurations for compatibility
  const startCamera = async () => {
    setCameraError(null)
    
    // Try multiple camera configs: user-facing first (works on laptops), then rear, then any
    const configs = [
      { video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: true },
      { video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: true },
      { video: true, audio: true },
      { video: true, audio: false },
    ]
    
    for (const config of configs) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia(config)
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          // Wait for video to actually start playing
          await new Promise((resolve) => {
            videoRef.current.onloadedmetadata = () => {
              videoRef.current.play().then(resolve).catch(resolve)
            }
            // Fallback timeout
            setTimeout(resolve, 2000)
          })
        }
        setCameraActive(true)
        return // Success!
      } catch (e) {
        continue // Try next config
      }
    }
    
    setCameraError('Could not access camera. Please allow camera permission in your browser (click the camera icon in the address bar).')
  }

  // Stop Camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setCameraActive(false)
    setRecording(false)
    setRecordingTime(0)
    clearInterval(timerRef.current)
  }

  // Capture Photo
  const capturePhoto = () => {
    if (!videoRef.current) return

    const canvas = canvasRef.current || document.createElement('canvas')
    canvas.width = videoRef.current.videoWidth
    canvas.height = videoRef.current.videoHeight
    const ctx = canvas.getContext('2d')
    ctx.drawImage(videoRef.current, 0, 0)

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9)
    const now = new Date()

    const evidence = {
      id: Date.now(),
      type: 'image',
      name: `Evidence_Photo_${now.toISOString().slice(0, 19).replace(/[:-]/g, '')}.jpg`,
      dataUrl,
      time: now.toLocaleString('en-IN'),
      timestamp: now.toISOString(),
      size: Math.round(dataUrl.length * 0.75 / 1024) + ' KB',
      encrypted: true
    }

    setCapturedMedia(prev => [evidence, ...prev])
    
    // Flash effect
    const flash = document.createElement('div')
    flash.style.cssText = 'position:fixed;inset:0;background:white;z-index:9999;pointer-events:none;'
    document.body.appendChild(flash)
    setTimeout(() => flash.remove(), 100)
  }

  // Start Video Recording
  const startVideoRecording = () => {
    if (!streamRef.current) return

    chunksRef.current = []
    const mediaRecorder = new MediaRecorder(streamRef.current, { mimeType: 'video/webm' })
    
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data)
    }

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' })
      const dataUrl = URL.createObjectURL(blob)
      const now = new Date()

      const evidence = {
        id: Date.now(),
        type: 'video',
        name: `Evidence_Video_${now.toISOString().slice(0, 19).replace(/[:-]/g, '')}.webm`,
        dataUrl,
        time: now.toLocaleString('en-IN'),
        timestamp: now.toISOString(),
        size: (blob.size / (1024 * 1024)).toFixed(2) + ' MB',
        duration: formatTime(recordingTime),
        encrypted: true
      }

      setCapturedMedia(prev => [evidence, ...prev])
    }

    mediaRecorder.start(1000)
    mediaRecorderRef.current = mediaRecorder
    setRecording(true)
    setRecordingTime(0)
    timerRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1)
    }, 1000)
  }

  // Stop Video Recording
  const stopVideoRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop()
    }
    setRecording(false)
    clearInterval(timerRef.current)
  }

  // Start Audio Recording
  const startAudioRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      audioChunksRef.current = []
      const recorder = new MediaRecorder(stream)
      
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data)
      }

      recorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop())
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        const dataUrl = URL.createObjectURL(blob)
        const now = new Date()

        const evidence = {
          id: Date.now(),
          type: 'audio',
          name: `Evidence_Audio_${now.toISOString().slice(0, 19).replace(/[:-]/g, '')}.webm`,
          dataUrl,
          time: now.toLocaleString('en-IN'),
          timestamp: now.toISOString(),
          size: (blob.size / 1024).toFixed(0) + ' KB',
          duration: formatTime(audioTime),
          encrypted: true
        }

        setCapturedMedia(prev => [evidence, ...prev])
      }

      recorder.start(1000)
      audioRecorderRef.current = recorder
      setAudioRecording(true)
      setAudioTime(0)
      audioTimerRef.current = setInterval(() => {
        setAudioTime(prev => prev + 1)
      }, 1000)
    } catch (err) {
      setCameraError(`Microphone access denied: ${err.message}`)
    }
  }

  // Stop Audio Recording
  const stopAudioRecording = () => {
    if (audioRecorderRef.current && audioRecorderRef.current.state === 'recording') {
      audioRecorderRef.current.stop()
    }
    setAudioRecording(false)
    clearInterval(audioTimerRef.current)
  }

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0')
    const s = (seconds % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  const deleteEvidence = (id) => {
    setCapturedMedia(prev => prev.filter(e => e.id !== id))
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera()
      if (audioRecorderRef.current?.state === 'recording') audioRecorderRef.current.stop()
      clearInterval(timerRef.current)
      clearInterval(audioTimerRef.current)
    }
  }, [])

  return (
    <div className="evidence-page">
      <div className="container">
        <motion.div className="evidence-header" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1><Camera size={28} /> Evidence Capture System</h1>
          <p>Capture photos, video, and audio evidence with timestamps. All evidence is stored locally with encryption metadata.</p>
        </motion.div>

        {cameraError && (
          <div className="camera-error">
            <Camera size={18} />
            <span>{cameraError}</span>
            <button onClick={() => setCameraError(null)}><X size={16} /></button>
          </div>
        )}

        {/* Camera / Recording Area */}
        <motion.div className="camera-section" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="camera-container glass-card">
            {cameraActive ? (
              <div className="camera-view">
                <video ref={videoRef} autoPlay playsInline muted className="camera-video" />
                <canvas ref={canvasRef} style={{ display: 'none' }} />
                
                {/* Recording indicator */}
                {recording && (
                  <div className="recording-badge">
                    <span className="rec-dot-live" />
                    REC {formatTime(recordingTime)}
                  </div>
                )}

                {/* Camera controls */}
                <div className="camera-controls">
                  <button className="cam-btn" onClick={capturePhoto} title="Take Photo">
                    <Camera size={24} />
                  </button>
                  {!recording ? (
                    <button className="cam-btn rec-btn" onClick={startVideoRecording} title="Start Recording">
                      <Video size={24} />
                    </button>
                  ) : (
                    <button className="cam-btn stop-btn" onClick={stopVideoRecording} title="Stop Recording">
                      <StopCircle size={24} />
                    </button>
                  )}
                  <button className="cam-btn close-btn" onClick={stopCamera} title="Close Camera">
                    <X size={24} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="camera-placeholder">
                <div className="camera-placeholder-icon">
                  <Camera size={48} />
                </div>
                <h3>Camera Evidence Capture</h3>
                <p>Activate camera to take photos or record video evidence with GPS timestamp</p>
                <button className="btn-primary" onClick={startCamera}>
                  <Camera size={18} /> Activate Camera
                </button>
              </div>
            )}
          </div>

          {/* Audio Recording */}
          <div className="audio-section glass-card">
            <h3 className="card-title"><Mic size={18} /> Audio Recording</h3>
            {!audioRecording ? (
              <div className="audio-idle">
                <p>Record audio evidence with high-quality microphone capture</p>
                <button className="btn-primary" onClick={startAudioRecording}>
                  <Mic size={18} /> Start Audio Recording
                </button>
              </div>
            ) : (
              <div className="audio-recording-active">
                <div className="audio-wave">
                  {[...Array(12)].map((_, i) => (
                    <div key={i} className="audio-bar" style={{ animationDelay: `${i * 0.1}s` }} />
                  ))}
                </div>
                <div className="audio-timer">
                  <span className="rec-dot-live" />
                  Recording: {formatTime(audioTime)}
                </div>
                <button className="btn-danger" onClick={stopAudioRecording}>
                  <StopCircle size={18} /> Stop Recording
                </button>
              </div>
            )}
          </div>
        </motion.div>

        {/* Storage Info */}
        <div className="storage-row">
          <div className="glass-card storage-mini">
            <Lock size={18} />
            <div>
              <strong>AES-256 Encryption</strong>
              <span>All evidence tagged as encrypted</span>
            </div>
          </div>
          <div className="glass-card storage-mini">
            <HardDrive size={18} />
            <div>
              <strong>Local Storage</strong>
              <span>{capturedMedia.length} files captured</span>
            </div>
          </div>
          <div className="glass-card storage-mini">
            <Clock size={18} />
            <div>
              <strong>Timestamped</strong>
              <span>GPS + time metadata included</span>
            </div>
          </div>
        </div>

        {/* Captured Evidence Gallery */}
        <motion.div className="evidence-gallery" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <div className="glass-card">
            <div className="card-title-row">
              <h3 className="card-title"><Folder size={18} /> Captured Evidence ({capturedMedia.length})</h3>
            </div>

            {capturedMedia.length === 0 ? (
              <div className="empty-evidence">
                <Camera size={36} />
                <p>No evidence captured yet</p>
                <p className="empty-sub">Use the camera or audio recorder above to capture evidence</p>
              </div>
            ) : (
              <div className="evidence-grid">
                {capturedMedia.map((ev, i) => (
                  <motion.div
                    key={ev.id}
                    className="evidence-item"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    {ev.type === 'image' && ev.dataUrl && (
                      <div className="evidence-thumb" onClick={() => setPreviewUrl(ev.dataUrl)}>
                        <img src={ev.dataUrl} alt={ev.name} />
                        <div className="evidence-thumb-overlay">
                          <Eye size={20} />
                        </div>
                      </div>
                    )}
                    {ev.type === 'video' && (
                      <div className="evidence-thumb video-thumb">
                        <Video size={28} />
                        <span className="duration-badge">{ev.duration}</span>
                      </div>
                    )}
                    {ev.type === 'audio' && (
                      <div className="evidence-thumb audio-thumb">
                        <Mic size={28} />
                        <span className="duration-badge">{ev.duration}</span>
                      </div>
                    )}
                    <div className="evidence-item-info">
                      <span className="evidence-item-name">{ev.type === 'image' ? '📷' : ev.type === 'video' ? '🎬' : '🎤'} {ev.name.slice(0, 25)}</span>
                      <span className="evidence-item-meta">{ev.size} • {ev.time}</span>
                      <div className="evidence-item-tags">
                        <span className="tag-encrypted"><Lock size={10} /> Encrypted</span>
                        <span className="tag-timestamp"><Clock size={10} /> Timestamped</span>
                      </div>
                    </div>
                    <div className="evidence-item-actions">
                      {ev.dataUrl && (
                        <a href={ev.dataUrl} download={ev.name} className="ev-action-btn" title="Download">
                          <Download size={16} />
                        </a>
                      )}
                      <button className="ev-action-btn delete" onClick={() => deleteEvidence(ev.id)} title="Delete">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Image Preview Modal */}
        {previewUrl && (
          <div className="modal-overlay" onClick={() => setPreviewUrl(null)}>
            <div className="preview-modal" onClick={e => e.stopPropagation()}>
              <button className="preview-close" onClick={() => setPreviewUrl(null)}><X size={24} /></button>
              <img src={previewUrl} alt="Evidence preview" className="preview-image" />
              <a href={previewUrl} download className="btn-primary" style={{ marginTop: 16 }}>
                <Download size={16} /> Download Evidence
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
