const Review = require('../models/Review');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Skill = require('../models/Skill');
const { createNotification } = require('../utils/notification.service');

// @desc    Submit a review for a booking
// @route   POST /api/reviews
// @access  Private
exports.submitReview = async (req, res, next) => {
  try {
    const { bookingId, rating, reviewText, type } = req.body;

    const booking = await Booking.findById(bookingId).populate('skill');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Determine who is reviewing whom
    let reviewerId = req.user.id;
    let revieweeId;

    if (type === 'teacher_rating') {
      // Student is rating the Teacher
      if (booking.student.toString() !== reviewerId) {
        return res.status(403).json({ success: false, message: 'Only the student of this booking can review the teacher' });
      }
      revieweeId = booking.teacher;
    } else {
      // Teacher is rating the Student
      if (booking.teacher.toString() !== reviewerId) {
        return res.status(403).json({ success: false, message: 'Only the teacher of this booking can review the student' });
      }
      revieweeId = booking.student;
    }

    // Check if review already exists
    const existingReview = await Review.findOne({ reviewer: reviewerId, booking: bookingId });
    if (existingReview) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this session' });
    }

    const review = await Review.create({
      reviewer: reviewerId,
      reviewee: revieweeId,
      booking: bookingId,
      rating,
      reviewText,
      type,
    });

    // Mark booking as completed upon review
    booking.status = 'completed';
    await booking.save();

    // Recalculate average rating for the reviewee (User)
    const userStats = await Review.aggregate([
      { $match: { reviewee: revieweeId } },
      { $group: { _id: '$reviewee', avgRating: { $avg: '$rating' }, total: { $sum: 1 } } }
    ]);

    if (userStats.length > 0) {
      await User.findByIdAndUpdate(revieweeId, {
        averageRating: parseFloat(userStats[0].avgRating.toFixed(1)),
        totalReviews: userStats[0].total,
      });
    }

    // Recalculate average rating for the Skill (only for teacher_rating)
    if (type === 'teacher_rating' && booking.skill) {
      const skillStats = await Review.aggregate([
        {
          $lookup: {
            from: 'bookings',
            localField: 'booking',
            foreignField: '_id',
            as: 'booking_details'
          }
        },
        { $unwind: '$booking_details' },
        { $match: { 'booking_details.skill': booking.skill._id, type: 'teacher_rating' } },
        { $group: { _id: '$booking_details.skill', avgRating: { $avg: '$rating' }, total: { $sum: 1 } } }
      ]);

      if (skillStats.length > 0) {
        await Skill.findByIdAndUpdate(booking.skill._id, {
          averageRating: parseFloat(skillStats[0].avgRating.toFixed(1)),
          totalReviews: skillStats[0].total,
        });
      }
    }

    // Notify the reviewee
    await createNotification(
      revieweeId,
      'New Review Received',
      `${req.user.name} has left you a ${rating}-star review.`,
      'review',
      '/profile/' + req.user.username
    );

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully!',
      review,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get reviews for a specific user
// @route   GET /api/reviews/user/:userId
// @access  Public
exports.getUserReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate('reviewer', 'name username profilePicture')
      .populate({
        path: 'booking',
        populate: { path: 'skill', select: 'title' }
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (err) {
    next(err);
  }
};
