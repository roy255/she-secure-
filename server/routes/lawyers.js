const express = require('express');
const Lawyer = require('../models/Lawyer');
const User = require('../models/User');
const { auth, adminOnly } = require('../middleware/auth');
const router = express.Router();

// POST /api/lawyers/register — Lawyer registration
router.post('/register', auth, async (req, res) => {
  try {
    const { barId, specialization, experience, bio } = req.body;

    const existingLawyer = await Lawyer.findOne({ barId });
    if (existingLawyer) {
      return res.status(400).json({ success: false, message: 'Bar ID already registered' });
    }

    const lawyer = await Lawyer.create({
      user: req.user._id,
      barId,
      specialization,
      experience,
      bio
    });

    // Update user role
    await User.findByIdAndUpdate(req.user._id, { role: 'lawyer' });

    res.status(201).json({ success: true, message: 'Registration submitted for verification', lawyer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/lawyers — Get all approved lawyers
router.get('/', async (req, res) => {
  try {
    const lawyers = await Lawyer.find({ verificationStatus: 'approved' })
      .populate('user', 'name email phone avatar')
      .sort({ rating: -1 });
    res.json({ success: true, lawyers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/lawyers/pending — Get pending verifications (admin)
router.get('/pending', auth, adminOnly, async (req, res) => {
  try {
    const lawyers = await Lawyer.find({ verificationStatus: 'pending' })
      .populate('user', 'name email phone');
    res.json({ success: true, lawyers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/lawyers/:id/verify — Verify lawyer (admin)
router.put('/:id/verify', auth, adminOnly, async (req, res) => {
  try {
    const { status } = req.body; // 'approved' or 'rejected'
    const lawyer = await Lawyer.findByIdAndUpdate(
      req.params.id,
      { verificationStatus: status, verifiedBy: req.user._id, verifiedAt: new Date() },
      { new: true }
    );

    if (!lawyer) {
      return res.status(404).json({ success: false, message: 'Lawyer not found' });
    }

    res.json({ success: true, message: `Lawyer ${status}`, lawyer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/lawyers/:id/appointment — Book appointment
router.post('/:id/appointment', auth, async (req, res) => {
  try {
    const { date, notes } = req.body;
    const lawyer = await Lawyer.findById(req.params.id);

    if (!lawyer || lawyer.verificationStatus !== 'approved') {
      return res.status(404).json({ success: false, message: 'Lawyer not found or not verified' });
    }

    lawyer.appointments.push({
      client: req.user._id,
      date,
      notes
    });
    await lawyer.save();

    res.json({ success: true, message: 'Appointment booked successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
