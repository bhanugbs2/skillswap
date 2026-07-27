const mongoose = require('mongoose');

const SessionSchema = new mongoose.Schema({
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true,
    unique: true,
  },
  meetingLink: {
    type: String,
    required: true,
  },
  startTime: {
    type: Date,
  },
  endTime: {
    type: Date,
  },
  status: {
    type: String,
    enum: ['scheduled', 'active', 'completed', 'cancelled'],
    default: 'scheduled',
  },
  duration: {
    type: Number, // in minutes
    default: 60,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Session', SessionSchema);
