const Meeting = require('../models/Meeting');
const Participant = require('../models/Participant');

// Helper to generate a meeting room ID (e.g., "abc-defg-hij")
const generateRoomId = () => {
  const chars = 'abcdefghijklmnopqrstuvwxyz';
  const part = (length) => Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${part(3)}-${part(4)}-${part(3)}`;
};

// @desc    Create a new meeting room
// @route   POST /api/meetings/create
// @access  Private
const createMeeting = async (req, res) => {
  try {
    const { title, passcode } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Please provide a meeting title' });
    }

    const roomId = generateRoomId();

    const meeting = await Meeting.create({
      roomId,
      title,
      host: req.user._id,
      passcode: passcode || '',
    });

    res.status(201).json({
      success: true,
      meeting,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify passcode and join meeting room
// @route   POST /api/meetings/join
// @access  Private
const joinMeeting = async (req, res) => {
  try {
    const { roomId, passcode } = req.body;

    if (!roomId) {
      return res.status(400).json({ success: false, message: 'Please provide a room ID' });
    }

    const meeting = await Meeting.findOne({ roomId, isActive: true });

    if (!meeting) {
      return res.status(404).json({ success: false, message: 'Meeting room not found or has ended' });
    }

    if (meeting.isLocked) {
      return res.status(403).json({ success: false, message: 'This meeting room is locked by the host' });
    }

    // Check passcode if required
    if (meeting.passcode && meeting.passcode !== passcode) {
      return res.status(401).json({ success: false, message: 'Incorrect meeting passcode', passcodeRequired: true });
    }

    res.json({
      success: true,
      meeting,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's meeting history
// @route   GET /api/meetings/history
// @access  Private
const getMeetingHistory = async (req, res) => {
  try {
    // Find meetings hosted by the user OR where the user joined as a participant
    const hostedMeetings = await Meeting.find({ host: req.user._id }).sort({ createdAt: -1 });

    const participantRecords = await Participant.find({ user: req.user._id })
      .populate('user', 'name email avatar')
      .sort({ joinedAt: -1 });

    // Extract unique meeting IDs that user participated in
    const participatedRoomIds = participantRecords
      .map(p => p.meetingId)
      .filter(id => id); // Filter out empty values

    // Find meetings matching these room IDs that weren't hosted by user
    const participatedMeetings = await Meeting.find({
      roomId: { $in: participatedRoomIds },
      host: { $ne: req.user._id }
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      history: {
        hosted: hostedMeetings,
        joined: participatedMeetings,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createMeeting,
  joinMeeting,
  getMeetingHistory,
};
