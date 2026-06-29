const mongoose = require('mongoose');

const evidenceSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sosAlert: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SOSAlert'
  },
  type: {
    type: String,
    enum: ['video', 'audio', 'image'],
    required: true
  },
  filename: {
    type: String,
    required: true
  },
  originalName: String,
  fileSize: Number,
  duration: String,
  mimeType: String,
  url: String,
  location: {
    latitude: Number,
    longitude: Number
  },
  encrypted: {
    type: Boolean,
    default: true
  },
  encryptionMethod: {
    type: String,
    default: 'AES-256'
  },
  metadata: {
    timestamp: { type: Date, default: Date.now },
    device: String,
    resolution: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Evidence', evidenceSchema);
