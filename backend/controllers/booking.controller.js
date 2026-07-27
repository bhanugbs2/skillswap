const Booking = require('../models/Booking');
const Skill = require('../models/Skill');
const Session = require('../models/Session');
const User = require('../models/User');
const { createNotification } = require('../utils/notification.service');

// @desc    Book a new session
// @route   POST /api/bookings
// @access  Private
exports.bookSession = async (req, res, next) => {
  try {
    const { skillId, date, timeSlot } = req.body;

    const skill = await Skill.findById(skillId).populate('creator');
    if (!skill) {
      return res.status(404).json({ success: false, message: 'Skill listing not found' });
    }

    if (skill.status !== 'approved') {
      return res.status(400).json({ success: false, message: 'This skill is not active' });
    }

    if (skill.creator._id.toString() === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot book your own skill session' });
    }

    const booking = await Booking.create({
      skill: skillId,
      student: req.user.id,
      teacher: skill.creator._id,
      date,
      timeSlot,
      status: 'pending',
    });

    // Notify teacher
    await createNotification(
      skill.creator._id,
      'New Session Request',
      `${req.user.name} has requested a session for your skill: ${skill.title}`,
      'booking',
      '/bookings'
    );

    res.status(201).json({
      success: true,
      message: 'Session requested successfully!',
      booking,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Accept session request
// @route   PUT /api/bookings/:id/accept
// @access  Private (Teacher Only)
exports.acceptRequest = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('student').populate('skill');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.teacher.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to accept this booking' });
    }

    if (booking.status !== 'pending' && booking.status !== 'rescheduled') {
      return res.status(400).json({ success: false, message: `Booking status is currently ${booking.status}` });
    }

    booking.status = 'accepted';
    await booking.save();

    // Create session & Jitsi Meet Link
    const meetingLink = `https://meet.jit.si/SkillSwap-Session-${booking._id}`;
    await Session.create({
      booking: booking._id,
      meetingLink,
      status: 'scheduled',
    });

    // Notify student
    await createNotification(
      booking.student._id,
      'Booking Request Accepted',
      `${req.user.name} has accepted your session request for ${booking.skill.title}!`,
      'booking',
      '/bookings'
    );

    res.status(200).json({
      success: true,
      message: 'Booking accepted and video session scheduled.',
      booking,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Reject session request
// @route   PUT /api/bookings/:id/reject
// @access  Private (Teacher Only)
exports.rejectRequest = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('student').populate('skill');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.teacher.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to reject this booking' });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Only pending bookings can be rejected' });
    }

    booking.status = 'rejected';
    await booking.save();

    // Notify student
    await createNotification(
      booking.student._id,
      'Booking Request Rejected',
      `${req.user.name} has declined your booking request for ${booking.skill.title}.`,
      'booking',
      '/bookings'
    );

    res.status(200).json({
      success: true,
      message: 'Booking request rejected.',
      booking,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private (Student/Teacher)
exports.cancelRequest = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('student').populate('teacher').populate('skill');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const isStudent = booking.student._id.toString() === req.user.id;
    const isTeacher = booking.teacher._id.toString() === req.user.id;

    if (!isStudent && !isTeacher) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking' });
    }

    booking.status = 'cancelled';
    await booking.save();

    // Cancel Session if it exists
    await Session.findOneAndUpdate({ booking: booking._id }, { status: 'cancelled' });

    // Notify the other party
    const recipientId = isStudent ? booking.teacher._id : booking.student._id;
    await createNotification(
      recipientId,
      'Booking Cancelled',
      `${req.user.name} has cancelled the booked session for ${booking.skill.title}.`,
      'booking',
      '/bookings'
    );

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully.',
      booking,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Propose rescheduling a booking
// @route   PUT /api/bookings/:id/reschedule
// @access  Private (Student/Teacher)
exports.rescheduleRequest = async (req, res, next) => {
  try {
    const { date, timeSlot, reason } = req.body;

    const booking = await Booking.findById(req.params.id).populate('student').populate('teacher').populate('skill');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const isStudent = booking.student._id.toString() === req.user.id;
    const isTeacher = booking.teacher._id.toString() === req.user.id;

    if (!isStudent && !isTeacher) {
      return res.status(403).json({ success: false, message: 'Not authorized to reschedule this booking' });
    }

    // Save reschedule detail
    booking.rescheduleDetails = {
      proposedBy: req.user.id,
      originalDate: booking.date,
      originalTimeSlot: {
        start: booking.timeSlot.start,
        end: booking.timeSlot.end,
      },
      reason,
    };

    booking.date = date;
    booking.timeSlot = timeSlot;
    booking.status = 'rescheduled';

    await booking.save();

    // Notify the other party
    const recipientId = isStudent ? booking.teacher._id : booking.student._id;
    await createNotification(
      recipientId,
      'Reschedule Proposed',
      `${req.user.name} has proposed to reschedule the booking for ${booking.skill.title}.`,
      'booking',
      '/bookings'
    );

    res.status(200).json({
      success: true,
      message: 'Reschedule request proposed successfully.',
      booking,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Accept rescheduling proposal
// @route   PUT /api/bookings/:id/accept-reschedule
// @access  Private (Student/Teacher)
exports.acceptReschedule = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('student').populate('teacher').populate('skill');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.status !== 'rescheduled') {
      return res.status(400).json({ success: false, message: 'No reschedule proposal found for this booking' });
    }

    // Must be accepted by the person who did NOT propose it
    if (booking.rescheduleDetails.proposedBy.toString() === req.user.id) {
      return res.status(403).json({ success: false, message: 'You cannot accept your own reschedule proposal' });
    }

    booking.status = 'accepted';
    booking.rescheduleDetails = undefined;
    await booking.save();

    // Update Session if exists
    await Session.findOneAndUpdate(
      { booking: booking._id },
      { status: 'scheduled' }
    );

    // Notify the proposer
    const isStudent = booking.student._id.toString() === req.user.id;
    const recipientId = isStudent ? booking.teacher._id : booking.student._id;

    await createNotification(
      recipientId,
      'Reschedule Request Accepted',
      `${req.user.name} has approved the rescheduled time for ${booking.skill.title}.`,
      'booking',
      '/bookings'
    );

    res.status(200).json({
      success: true,
      message: 'Rescheduled booking accepted.',
      booking,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Reject rescheduling proposal
// @route   PUT /api/bookings/:id/reject-reschedule
// @access  Private (Student/Teacher)
exports.rejectReschedule = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('student').populate('teacher').populate('skill');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.status !== 'rescheduled') {
      return res.status(400).json({ success: false, message: 'No reschedule proposal found for this booking' });
    }

    if (booking.rescheduleDetails.proposedBy.toString() === req.user.id) {
      return res.status(403).json({ success: false, message: 'You cannot reject your own reschedule proposal' });
    }

    // Revert to original settings and mark status as accepted or pending
    const originalDate = booking.rescheduleDetails.originalDate;
    const originalSlots = booking.rescheduleDetails.originalTimeSlot;

    booking.date = originalDate;
    booking.timeSlot = originalSlots;
    booking.status = 'accepted'; // revert back to accepted
    booking.rescheduleDetails = undefined;

    await booking.save();

    // Notify proposer
    const isStudent = booking.student._id.toString() === req.user.id;
    const recipientId = isStudent ? booking.teacher._id : booking.student._id;

    await createNotification(
      recipientId,
      'Reschedule Request Rejected',
      `${req.user.name} declined the reschedule proposal. Reverted to previous slot.`,
      'booking',
      '/bookings'
    );

    res.status(200).json({
      success: true,
      message: 'Reschedule request rejected. Restored original booking slot.',
      booking,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get user bookings (with tabs filter)
// @route   GET /api/bookings
// @access  Private
exports.getBookings = async (req, res, next) => {
  try {
    const { status } = req.query; // pending, upcoming, completed, cancelled, rescheduled

    const query = {};
    if (req.user.role === 'teacher') {
      query.teacher = req.user.id;
    } else {
      query.student = req.user.id;
    }

    if (status) {
      if (status === 'upcoming') {
        query.status = { $in: ['accepted', 'rescheduled'] };
        query.date = { $gte: new Date() };
      } else if (status === 'completed') {
        query.status = 'completed';
      } else {
        query.status = status;
      }
    }

    const bookings = await Booking.find(query)
      .populate('student', 'name username profilePicture')
      .populate('teacher', 'name username profilePicture')
      .populate({
        path: 'skill',
        populate: { path: 'category' }
      })
      .sort({ date: 1, 'timeSlot.start': 1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get live session of a booking
// @route   GET /api/bookings/:id/session
// @access  Private
exports.getSessionByBookingId = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.student.toString() !== req.user.id && booking.teacher.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to access this session' });
    }

    const session = await Session.findOne({ booking: booking._id });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Active meeting session not found' });
    }

    res.status(200).json({
      success: true,
      session,
    });
  } catch (err) {
    next(err);
  }
};
