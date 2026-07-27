const User = require('../models/User');
const Skill = require('../models/Skill');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const { uploadFile } = require('../utils/fileUpload');

// @desc    Update user profile details
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const fieldsToUpdate = {
      name: req.body.name,
      phone: req.body.phone,
      bio: req.body.bio,
      location: req.body.location ? JSON.parse(req.body.location) : undefined,
      socialLinks: req.body.socialLinks ? JSON.parse(req.body.socialLinks) : undefined,
      skills: req.body.skills ? JSON.parse(req.body.skills) : undefined,
      experience: req.body.experience ? JSON.parse(req.body.experience) : undefined,
      education: req.body.education ? JSON.parse(req.body.education) : undefined,
    };

    // Remove undefined keys
    Object.keys(fieldsToUpdate).forEach(key => {
      if (fieldsToUpdate[key] === undefined) {
        delete fieldsToUpdate[key];
      }
    });

    // Handle Profile Picture upload
    if (req.file) {
      const fileUrl = await uploadFile(req.file.path);
      fieldsToUpdate.profilePicture = fileUrl;
    }

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get public profile of a user by username
// @route   GET /api/users/profile/:username
// @access  Public
exports.getPublicProfile = async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.params.username });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found',
      });
    }

    // Retrieve active/approved skills matching this creator
    const skills = await Skill.find({ creator: user._id, status: 'approved' }).populate('category');

    // Retrieve reviews of this user (where they are reviewee)
    const reviews = await Review.find({ reviewee: user._id })
      .populate('reviewer', 'name username profilePicture')
      .populate({
        path: 'booking',
        populate: { path: 'skill', select: 'title' }
      });

    res.status(200).json({
      success: true,
      user,
      skills,
      reviews,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user availability
// @route   PUT /api/users/availability
// @access  Private
exports.updateAvailability = async (req, res, next) => {
  try {
    const { timezone, days } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.availability = {
      timezone: timezone || user.availability.timezone,
      days: days || user.availability.days,
    };

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Availability schedule updated',
      user,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Upload user educational/professional certificate
// @route   POST /api/users/certificates
// @access  Private
exports.uploadCertificate = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a certificate document' });
    }

    const { title, organization, issueDate } = req.body;
    if (!title || !organization) {
      return res.status(400).json({ success: false, message: 'Title and organization are required' });
    }

    const credentialUrl = await uploadFile(req.file.path);

    const user = await User.findById(req.user.id);
    user.certificates.push({
      title,
      organization,
      issueDate: issueDate || undefined,
      credentialUrl,
    });

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Certificate uploaded and added successfully',
      certificates: user.certificates,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get analytics for current user dashboard
// @route   GET /api/users/dashboard
// @access  Private
exports.getDashboardAnalytics = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    let analytics = {};

    if (role === 'teacher') {
      // Teacher stats
      const totalSessions = await Booking.countDocuments({ teacher: userId, status: 'completed' });
      const pendingBookings = await Booking.countDocuments({ teacher: userId, status: 'pending' });
      const activeSkillsCount = await Skill.countDocuments({ creator: userId, status: 'approved' });
      const upcomingSessions = await Booking.find({
        teacher: userId,
        status: { $in: ['accepted', 'rescheduled'] },
        date: { $gte: new Date() }
      })
      .populate('student', 'name username profilePicture')
      .populate('skill', 'title')
      .sort({ date: 1, 'timeSlot.start': 1 })
      .limit(5);

      const reviews = await Review.find({ reviewee: userId })
        .populate('reviewer', 'name profilePicture')
        .sort({ createdAt: -1 })
        .limit(3);

      analytics = {
        totalSessions,
        pendingBookings,
        activeSkillsCount,
        upcomingSessions,
        reviews,
        rating: req.user.averageRating,
      };
    } else {
      // Student stats
      const totalBookings = await Booking.countDocuments({ student: userId });
      const completedSessions = await Booking.countDocuments({ student: userId, status: 'completed' });
      const pendingRequests = await Booking.countDocuments({ student: userId, status: 'pending' });
      const upcomingSessions = await Booking.find({
        student: userId,
        status: { $in: ['accepted', 'rescheduled'] },
        date: { $gte: new Date() }
      })
      .populate('teacher', 'name username profilePicture')
      .populate('skill', 'title')
      .sort({ date: 1, 'timeSlot.start': 1 })
      .limit(5);

      analytics = {
        totalBookings,
        completedSessions,
        pendingRequests,
        upcomingSessions,
      };
    }

    res.status(200).json({
      success: true,
      analytics,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get matching user/teacher recommendations
// @route   GET /api/users/recommendations
// @access  Private
exports.getRecommendations = async (req, res, next) => {
  try {
    // Recommend top rated skills/teachers that are NOT the current user
    const recommendations = await Skill.find({
      creator: { $ne: req.user.id },
      status: 'approved'
    })
    .populate('creator', 'name username profilePicture averageRating')
    .populate('category')
    .sort({ averageRating: -1, totalReviews: -1 })
    .limit(4);

    res.status(200).json({
      success: true,
      recommendations,
    });
  } catch (err) {
    next(err);
  }
};
