const mongoose = require('mongoose');

const WhiteboardSessionSchema = new mongoose.Schema({
  meetingId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  elements: {
    type: Array, // Array of whiteboard elements (pencil paths, shapes, text, etc.)
    default: [],
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('WhiteboardSession', WhiteboardSessionSchema);
