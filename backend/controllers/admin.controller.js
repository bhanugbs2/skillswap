const User = require('../models/User');
const Skill = require('../models/Skill');
const Booking = require('../models/Booking');
const Report = require('../models/Report');
const Category = require('../models/Category');
const { createNotification } = require('../utils/notification.service');

// ==========================================
// USER REPORTING SYSTEM (User Facing)
// ==========================================

// @desc    Submit a abuse report on User or Skill
// @route   POST /api/reports
// @access  Private
exports.createReport = async (req, res, next) => {
  try {
    const { targetUserId, targetSkillId, reason, description } = req.body;

    if (!reason || !description) {
      return res.status(400).json({ success: false, message: 'Reason and description are required' });
    }

    const report = await Report.create({
      reporter: req.user.id,
      targetUser: targetUserId || undefined,
      targetSkill: targetSkillId || undefined,
      reason,
      description,
      status: 'pending',
    });

    res.status(201).json({
      success: true,
      message: 'Report submitted successfully. Admins will review it shortly.',
      report,
    });
  } catch (err) {
    next(err);
  }
};


// ==========================================
// ADMIN DASHBOARD & ANALYTICS (Admin Only)
// ==========================================

// @desc    Get system wide statistics and counts
// @route   GET /api/admin/analytics
// @access  Private (Admin Only)
exports.getAnalytics = async (req, res, next) => {
  try {
    const usersCount = await User.countDocuments();
    const studentsCount = await User.countDocuments({ role: 'student' });
    const teachersCount = await User.countDocuments({ role: 'teacher' });

    const skillsCount = await Skill.countDocuments();
    const approvedSkills = await Skill.countDocuments({ status: 'approved' });
    const pendingSkills = await Skill.countDocuments({ status: 'pending' });

    const bookingsCount = await Booking.countDocuments();
    const completedBookings = await Booking.countDocuments({ status: 'completed' });
    const cancelledBookings = await Booking.countDocuments({ status: 'cancelled' });

    const reportsCount = await Report.countDocuments({ status: 'pending' });

    // Category distribution
    const categoryStats = await Skill.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    const populatedCategoryStats = await Category.populate(categoryStats, { path: '_id', select: 'name' });

    res.status(200).json({
      success: true,
      analytics: {
        users: { total: usersCount, students: studentsCount, teachers: teachersCount },
        skills: { total: skillsCount, approved: approvedSkills, pending: pendingSkills },
        bookings: { total: bookingsCount, completed: completedBookings, cancelled: cancelledBookings },
        reports: { pending: reportsCount },
        categories: populatedCategoryStats.map(stat => ({
          category: stat._id ? stat._id.name : 'Unknown',
          count: stat.count
        }))
      }
    });
  } catch (err) {
    next(err);
  }
};


// ==========================================
// USER MODERATION (Admin Only)
// ==========================================

// @desc    Get all users (with search and role filters)
// @route   GET /api/admin/users
// @access  Private (Admin Only)
exports.getUsers = async (req, res, next) => {
  try {
    const { search, role, status } = req.query;

    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (role) query.role = role;
    if (status) query.status = status;

    const users = await User.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle suspension state of a user
// @route   PUT /api/admin/users/:id/suspend
// @access  Private (Admin Only)
exports.suspendUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot suspend other admins' });
    }

    user.status = user.status === 'suspended' ? 'active' : 'suspended';
    await user.save();

    res.status(200).json({
      success: true,
      message: `User status changed to ${user.status}`,
      user,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a user completely
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin Only)
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot delete admins' });
    }

    // Remove skills and bookings associated
    await Skill.deleteMany({ creator: user._id });
    await Booking.deleteMany({ $or: [{ student: user._id }, { teacher: user._id }] });
    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: 'User and all associated assets deleted permanently',
    });
  } catch (err) {
    next(err);
  }
};


// ==========================================
// SKILLS MODERATION (Admin Only)
// ==========================================

// @desc    Get all skills including pending
// @route   GET /api/admin/skills
// @access  Private (Admin Only)
exports.getAdminSkills = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status) query.status = status;

    const skills = await Skill.find(query)
      .populate('creator', 'name username email')
      .populate('category')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: skills.length,
      skills,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Approve a skill listing
// @route   PUT /api/admin/skills/:id/approve
// @access  Private (Admin Only)
exports.approveSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id).populate('creator');
    if (!skill) {
      return res.status(404).json({ success: false, message: 'Skill not found' });
    }

    skill.status = 'approved';
    await skill.save();

    // Promote Student to Teacher role if they register a skill and get approved
    if (skill.creator.role === 'student') {
      await User.findByIdAndUpdate(skill.creator._id, { role: 'teacher' });
    }

    // Send notification
    await createNotification(
      skill.creator._id,
      'Skill Listing Approved!',
      `Your skill listing "${skill.title}" has been approved by admins and is now public.`,
      'system',
      '/profile/' + skill.creator.username
    );

    res.status(200).json({
      success: true,
      message: 'Skill approved successfully',
      skill,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Reject a skill listing
// @route   PUT /api/admin/skills/:id/reject
// @access  Private (Admin Only)
exports.rejectSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id);
    if (!skill) {
      return res.status(404).json({ success: false, message: 'Skill not found' });
    }

    skill.status = 'rejected';
    await skill.save();

    // Send notification
    await createNotification(
      skill.creator,
      'Skill Listing Declined',
      `Your skill listing "${skill.title}" was declined. Please verify inputs and submit again.`,
      'system',
      '/dashboard'
    );

    res.status(200).json({
      success: true,
      message: 'Skill rejected successfully',
      skill,
    });
  } catch (err) {
    next(err);
  }
};


// ==========================================
// REPORTS MODERATION (Admin Only)
// ==========================================

// @desc    Get all reports
// @route   GET /api/admin/reports
// @access  Private (Admin Only)
exports.getReports = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status) query.status = status;

    const reports = await Report.find(query)
      .populate('reporter', 'name username email')
      .populate('targetUser', 'name username email status')
      .populate('targetSkill', 'title status')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reports.length,
      reports,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Resolve a submitted abuse report
// @route   PUT /api/admin/reports/:id/resolve
// @access  Private (Admin Only)
exports.resolveReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    report.status = 'resolved';
    await report.save();

    res.status(200).json({
      success: true,
      message: 'Report status marked as resolved',
      report,
    });
  } catch (err) {
    next(err);
  }
};


// ==========================================
// CATEGORIES MANAGEMENT (Admin Only)
// ==========================================

// @desc    Create a category
// @route   POST /api/admin/categories
// @access  Private (Admin Only)
exports.createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const catExists = await Category.findOne({ name });
    if (catExists) {
      return res.status(400).json({ success: false, message: 'Category already exists' });
    }

    const category = await Category.create({ name, description });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      category,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a category
// @route   DELETE /api/admin/categories/:id
// @access  Private (Admin Only)
exports.deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    await category.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};
