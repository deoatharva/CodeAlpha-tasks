const express = require('express');
const router = express.Router();
const { saveWhiteboard, getWhiteboard } = require('../controllers/whiteboardController');
const { protect } = require('../middleware/authMiddleware');

router.post('/save', protect, saveWhiteboard);
router.get('/:meetingId', protect, getWhiteboard);

module.exports = router;
