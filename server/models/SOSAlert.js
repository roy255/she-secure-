const mongoose = require('mongoose');

const sosAlertSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  location: {
    latitude: { type: Number, required: false },
    longitude: { type: Number, required: false },
    address: String
  },
  locationHistory: [{
    latitude: Number,
    longitude: Number,
    timestamp: { type: Date, default: Date.now }
  }],
  status: {
    type: String,
    enum: ['active', 'resolved', 'cancelled'],
    default: 'active'
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'high'
  },
  contactsAlerted: [{
    name: String,
    phone: String,
    alertedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['sent', 'delivered', 'failed'], default: 'sent' }
  }],
  evidenceLinks: [{
    type: { type: String, enum: ['video', 'audio', 'image'] },
    url: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  notes: String,
  resolvedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('SOSAlert', sosAlertSchema);
