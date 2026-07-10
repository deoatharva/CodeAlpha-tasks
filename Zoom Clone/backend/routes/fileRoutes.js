const express = require('express');
const router = express.Router();
const { uploadFile, downloadFile, getMeetingFiles } = require('../controllers/fileController');
const { protect } = require('../middleware/authMiddleware');

router.post('/upload', protect, uploadFile);
router.get('/download/:id', protect, downloadFile);
router.get('/meeting/:meetingId', protect, getMeetingFiles);

module.exports = router;
