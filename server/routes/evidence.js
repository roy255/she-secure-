const express = require('express');
const Evidence = require('../models/Evidence');
const { auth } = require('../middleware/auth');
const router = express.Router();

// GET /api/evidence — Get user's evidence files
router.get('/', auth, async (req, res) => {
  try {
    const evidence = await Evidence.find({ user: req.user._id })
      .sort({ createdAt: -1 });
    res.json({ success: true, evidence });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/evidence — Upload evidence metadata
router.post('/', auth, async (req, res) => {
  try {
    const { type, filename, originalName, fileSize, duration, mimeType, url, latitude, longitude, sosAlertId } = req.body;

    const evidence = await Evidence.create({
      user: req.user._id,
      sosAlert: sosAlertId || undefined,
      type,
      filename,
      originalName,
      fileSize,
      duration,
      mimeType,
      url,
      location: { latitude, longitude }
    });

    res.status(201).json({ success: true, message: 'Evidence recorded', evidence });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/evidence/:id — Delete evidence
router.delete('/:id', auth, async (req, res) => {
  try {
    const evidence = await Evidence.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });
    
    if (!evidence) {
      return res.status(404).json({ success: false, message: 'Evidence not found' });
    }

    res.json({ success: true, message: 'Evidence deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
