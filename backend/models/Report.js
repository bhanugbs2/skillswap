const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  targetUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  targetSkill: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Skill',
  },
  reason: {
    type: String,
    required: [true, 'Please provide a reason for the report'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Please describe details of the issue'],
    trim: true,
  },
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'resolved'],
    default: 'pending',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Report', ReportSchema);
