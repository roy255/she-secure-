const express = require('express');
const CommunityReport = require('../models/CommunityReport');
const { auth } = require('../middleware/auth');
const router = express.Router();

// GET /api/community — Get all reports
router.get('/', async (req, res) => {
  try {
    const { type, limit = 20, page = 1 } = req.query;
    const filter = { isActive: true };
    if (type && type !== 'all') filter.type = type;

    const reports = await CommunityReport.find(filter)
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await CommunityReport.countDocuments(filter);

    res.json({ 
      success: true, 
      reports, 
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/community — Create report
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, type, location } = req.body;

    const report = await CommunityReport.create({
      user: req.user._id,
      title,
      description,
      type,
      location
    });

    await report.populate('user', 'name avatar');

    res.status(201).json({ success: true, message: 'Report submitted', report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/community/:id/upvote — Toggle upvote
router.put('/:id/upvote', auth, async (req, res) => {
  try {
    const report = await CommunityReport.findById(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    const index = report.upvotes.indexOf(req.user._id);
    if (index > -1) {
      report.upvotes.splice(index, 1);
    } else {
      report.upvotes.push(req.user._id);
    }
    await report.save();

    res.json({ success: true, upvotes: report.upvotes.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/community/:id/comment — Add comment
router.post('/:id/comment', auth, async (req, res) => {
  try {
    const report = await CommunityReport.findById(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    report.comments.push({ user: req.user._id, text: req.body.text });
    await report.save();

    res.json({ success: true, message: 'Comment added', comments: report.comments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
