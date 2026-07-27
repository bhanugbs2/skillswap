const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  skill: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Skill',
    required: true,
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: Date,
    required: [true, 'Please select a date for the session'],
  },
  timeSlot: {
    start: {
      type: String,
      required: true,
    },
    end: {
      type: String,
      required: true,
    },
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'cancelled', 'rescheduled', 'completed'],
    default: 'pending',
  },
  rescheduleDetails: {
    proposedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    originalDate: Date,
    originalTimeSlot: {
      start: String,
      end: String,
    },
    reason: String,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Booking', BookingSchema);
