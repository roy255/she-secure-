const express = require('express');
const User = require('../models/User');
const SOSAlert = require('../models/SOSAlert');
const CommunityReport = require('../models/CommunityReport');
const Lawyer = require('../models/Lawyer');
const Evidence = require('../models/Evidence');
const { auth, adminOnly } = require('../middleware/auth');
const router = express.Router();

// GET /api/admin/stats — Dashboard statistics
router.get('/stats', auth, adminOnly, async (req, res) => {
  try {
    const [totalUsers, activeAlerts, totalReports, verifiedLawyers, pendingLawyers, totalEvidence] = await Promise.all([
      User.countDocuments(),
      SOSAlert.countDocuments({ status: 'active' }),
      CommunityReport.countDocuments(),
      Lawyer.countDocuments({ verificationStatus: 'approved' }),
      Lawyer.countDocuments({ verificationStatus: 'pending' }),
      Evidence.countDocuments()
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        activeAlerts,
        totalReports,
        verifiedLawyers,
        pendingLawyers,
        totalEvidence
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/admin/recent-alerts — Recent SOS alerts
router.get('/recent-alerts', auth, adminOnly, async (req, res) => {
  try {
    const alerts = await SOSAlert.find()
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, alerts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/admin/users — List all users
router.get('/users', auth, adminOnly, async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
