const Skill = require('../models/Skill');
const Category = require('../models/Category');
const Review = require('../models/Review');
const { uploadFile } = require('../utils/fileUpload');

// @desc    Create a new skill
// @route   POST /api/skills
// @access  Private (Student/Teacher)
exports.createSkill = async (req, res, next) => {
  try {
    const { title, description, category, experienceLevel, language, availability } = req.body;

    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    let images = [];
    let certificates = [];

    // Parse uploaded files if present
    if (req.files) {
      if (req.files.images) {
        for (const file of req.files.images) {
          const url = await uploadFile(file.path);
          images.push(url);
        }
      }
      if (req.files.certificates) {
        for (const file of req.files.certificates) {
          const url = await uploadFile(file.path);
          certificates.push(url);
        }
      }
    }

    const skill = await Skill.create({
      title,
      description,
      category,
      experienceLevel,
      language,
      availability,
      images,
      certificates,
      creator: req.user.id,
      status: 'pending' // Admin approval required
    });

    res.status(201).json({
      success: true,
      message: 'Skill created successfully and is pending admin approval.',
      skill,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get skills list with filters, sorting & pagination
// @route   GET /api/skills
// @access  Public
exports.getSkills = async (req, res, next) => {
  try {
    const { search, category, experienceLevel, language, sort, page = 1, limit = 10 } = req.query;

    const query = { status: 'approved' };

    // Search query on title & description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Category filter (accepts ID or category slug)
    if (category) {
      if (category.match(/^[0-9a-fA-F]{24}$/)) {
        query.category = category;
      } else {
        const cat = await Category.findOne({ slug: category });
        if (cat) {
          query.category = cat._id;
        } else {
          // If category slug not found, force query to return empty
          query.category = '000000000000000000000000';
        }
      }
    }

    // Experience level
    if (experienceLevel) {
      query.experienceLevel = experienceLevel;
    }

    // Language
    if (language) {
      query.language = { $regex: language, $options: 'i' };
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Sorting
    let sortQuery = { createdAt: -1 };
    if (sort === 'rating') {
      sortQuery = { averageRating: -1, totalReviews: -1 };
    } else if (sort === 'oldest') {
      sortQuery = { createdAt: 1 };
    } else if (sort === 'title') {
      sortQuery = { title: 1 };
    }

    const total = await Skill.countDocuments(query);
    const skills = await Skill.find(query)
      .populate('creator', 'name username profilePicture averageRating')
      .populate('category')
      .sort(sortQuery)
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: skills.length,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
      },
      skills,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single skill by ID
// @route   GET /api/skills/:id
// @access  Public
exports.getSkillById = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id)
      .populate('creator', 'name username bio profilePicture averageRating totalReviews availability')
      .populate('category');

    if (!skill) {
      return res.status(404).json({ success: false, message: 'Skill listing not found' });
    }

    // Retrieve corresponding reviews
    const reviews = await Review.find({ booking: { $in: await getSkillBookingIds(skill._id) } })
      .populate('reviewer', 'name profilePicture')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      skill,
      reviews
    });
  } catch (err) {
    next(err);
  }
};

// Helper function to extract booking IDs for reviews
async function getSkillBookingIds(skillId) {
  const bookings = await Booking.find({ skill: skillId });
  return bookings.map(b => b._id);
}

// @desc    Update an existing skill
// @route   PUT /api/skills/:id
// @access  Private (Owner Only)
exports.updateSkill = async (req, res, next) => {
  try {
    let skill = await Skill.findById(req.params.id);
    if (!skill) {
      return res.status(404).json({ success: false, message: 'Skill listing not found' });
    }

    // Check ownership
    if (skill.creator.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this skill' });
    }

    const { title, description, category, experienceLevel, language, availability } = req.body;

    skill.title = title || skill.title;
    skill.description = description || skill.description;
    skill.experienceLevel = experienceLevel || skill.experienceLevel;
    skill.language = language || skill.language;
    skill.availability = availability || skill.availability;

    if (category) {
      const catExists = await Category.findById(category);
      if (catExists) {
        skill.category = category;
      }
    }

    // Upload new files
    if (req.files) {
      if (req.files.images) {
        for (const file of req.files.images) {
          const url = await uploadFile(file.path);
          skill.images.push(url);
        }
      }
      if (req.files.certificates) {
        for (const file of req.files.certificates) {
          const url = await uploadFile(file.path);
          skill.certificates.push(url);
        }
      }
    }

    // Reset status to pending for admin re-review upon modification
    skill.status = 'pending';

    await skill.save();

    res.status(200).json({
      success: true,
      message: 'Skill updated and pending approval review.',
      skill,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a skill
// @route   DELETE /api/skills/:id
// @access  Private (Owner/Admin)
exports.deleteSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id);
    if (!skill) {
      return res.status(404).json({ success: false, message: 'Skill listing not found' });
    }

    if (skill.creator.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this skill' });
    }

    await skill.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Skill deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all categories
// @route   GET /api/skills/categories
// @access  Public
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find();
    res.status(200).json({
      success: true,
      categories,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get trending skills
// @route   GET /api/skills/trending
// @access  Public
exports.getTrendingSkills = async (req, res, next) => {
  try {
    const trending = await Skill.find({ status: 'approved' })
      .populate('creator', 'name username profilePicture averageRating')
      .populate('category')
      .sort({ averageRating: -1, totalReviews: -1 })
      .limit(6);

    res.status(200).json({
      success: true,
      skills: trending,
    });
  } catch (err) {
    next(err);
  }
};
