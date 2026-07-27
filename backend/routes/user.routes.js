const express = require('express');
const router = express.Router();
const {
  updateProfile,
  getPublicProfile,
  updateAvailability,
  uploadCertificate,
  getDashboardAnalytics,
  getRecommendations
} = require('../controllers/user.controller');

const { updateProfileValidator } = require('../validators/user.validator');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.put('/profile', protect, upload.single('profilePicture'), updateProfileValidator, updateProfile);
router.get('/profile/:username', getPublicProfile);
router.put('/availability', protect, updateAvailability);
router.post('/certificates', protect, upload.single('certificate'), uploadCertificate);
router.get('/dashboard', protect, getDashboardAnalytics);
router.get('/recommendations', protect, getRecommendations);

module.exports = router;
