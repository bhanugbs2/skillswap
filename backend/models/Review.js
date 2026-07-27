const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  reviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  reviewee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true,
  },
  rating: {
    type: Number,
    required: [true, 'Please add a rating between 1 and 5'],
    min: 1,
    max: 5,
  },
  reviewText: {
    type: String,
    required: [true, 'Please add a review text'],
    trim: true,
  },
  type: {
    type: String,
    enum: ['teacher_rating', 'student_rating'],
    required: true,
  },
}, {
  timestamps: true,
});

// Ensure a user can only review a booking once per perspective
ReviewSchema.index({ reviewer: 1, booking: 1 }, { unique: true });

module.exports = mongoose.model('Review', ReviewSchema);
