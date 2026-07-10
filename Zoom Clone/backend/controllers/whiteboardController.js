const WhiteboardSession = require('../models/WhiteboardSession');

// @desc    Save/Update whiteboard drawing elements
// @route   POST /api/whiteboard/save
// @access  Private
const saveWhiteboard = async (req, res) => {
  try {
    const { meetingId, elements } = req.body;

    if (!meetingId) {
      return res.status(400).json({ success: false, message: 'Meeting room ID is required' });
    }

    // Upsert whiteboard session: find by meetingId and update or insert new
    const session = await WhiteboardSession.findOneAndUpdate(
      { meetingId },
      { elements, updatedAt: Date.now() },
      { new: true, upsert: true }
    );

    res.json({
      success: true,
      session,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get whiteboard elements for a meeting room
// @route   GET /api/whiteboard/:meetingId
// @access  Private
const getWhiteboard = async (req, res) => {
  try {
    const { meetingId } = req.params;

    const session = await WhiteboardSession.findOne({ meetingId });

    res.json({
      success: true,
      elements: session ? session.elements : [],
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  saveWhiteboard,
  getWhiteboard,
};
