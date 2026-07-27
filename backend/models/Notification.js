const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  message: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    enum: ['booking', 'message', 'review', 'system'],
    required: true,
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  link: {
    type: String, // UI page to redirect to (e.g. '/bookings', '/messages')
    default: '',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Notification', NotificationSchema);
