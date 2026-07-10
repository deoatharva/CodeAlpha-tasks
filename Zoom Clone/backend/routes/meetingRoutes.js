const express = require('express');
const router = express.Router();
const { createMeeting, joinMeeting, getMeetingHistory } = require('../controllers/meetingController');
const { protect } = require('../middleware/authMiddleware');

router.post('/create', protect, createMeeting);
router.post('/join', protect, joinMeeting);
router.get('/history', protect, getMeetingHistory);

module.exports = router;
