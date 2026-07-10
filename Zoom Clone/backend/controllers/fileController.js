const path = require('path');
const fs = require('fs');
const multer = require('multer');
const SharedFile = require('../models/SharedFile');

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  },
});

// Configure Multer
const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB file limit
}).single('file');

// @desc    Upload file to a meeting room
// @route   POST /api/files/upload
// @access  Private
const uploadFile = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: 'File upload failed: ' + err.message });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a file' });
    }

    try {
      const { meetingId } = req.body;

      if (!meetingId) {
        // Clean up file if meeting ID is missing
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ success: false, message: 'Meeting room ID is required' });
      }

      const fileRecord = await SharedFile.create({
        meetingId,
        sender: req.user._id,
        senderName: req.user.name,
        fileName: req.file.originalname,
        filePath: req.file.path,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
      });

      res.status(201).json({
        success: true,
        file: {
          id: fileRecord._id,
          fileName: fileRecord.fileName,
          fileSize: fileRecord.fileSize,
          mimeType: fileRecord.mimeType,
          senderName: fileRecord.senderName,
          createdAt: fileRecord.createdAt,
        },
      });
    } catch (error) {
      // Clean up file if saving to database fails
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      res.status(500).json({ success: false, message: error.message });
    }
  });
};

// @desc    Download a shared file
// @route   GET /api/files/download/:id
// @access  Private (or public with validation, but we protect it)
const downloadFile = async (req, res) => {
  try {
    const fileRecord = await SharedFile.findById(req.params.id);

    if (!fileRecord) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    if (!fs.existsSync(fileRecord.filePath)) {
      return res.status(404).json({ success: false, message: 'Physical file not found on server' });
    }

    res.download(fileRecord.filePath, fileRecord.fileName);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get files shared in a meeting room
// @route   GET /api/files/meeting/:meetingId
// @access  Private
const getMeetingFiles = async (req, res) => {
  try {
    const files = await SharedFile.find({ meetingId: req.params.meetingId }).sort({ createdAt: 1 });
    res.json({
      success: true,
      files: files.map(file => ({
        id: file._id,
        fileName: file.fileName,
        fileSize: file.fileSize,
        mimeType: file.mimeType,
        senderName: file.senderName,
        createdAt: file.createdAt,
      })),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  uploadFile,
  downloadFile,
  getMeetingFiles,
};
