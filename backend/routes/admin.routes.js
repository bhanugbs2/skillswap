const express = require('express');
const router = express.Router();
const {
  createReport,
  getAnalytics,
  getUsers,
  suspendUser,
  deleteUser,
  getAdminSkills,
  approveSkill,
  rejectSkill,
  getReports,
  resolveReport,
  createCategory,
  deleteCategory
} = require('../controllers/admin.controller');

const { protect, authorize } = require('../middleware/auth');

// Secure all endpoints in this router
router.use(protect);

// User-facing reporting endpoint
router.post('/reports', createReport);

// Restrict all subsequent endpoints to Admins only
router.use(authorize('admin'));

// Analytics
router.get('/analytics', getAnalytics);

// User Management
router.route('/users')
  .get(getUsers);
router.put('/users/:id/suspend', suspendUser);
router.delete('/users/:id', deleteUser);

// Skill Listings Moderation
router.get('/skills', getAdminSkills);
router.put('/skills/:id/approve', approveSkill);
router.put('/skills/:id/reject', rejectSkill);

// Reports Management
router.get('/reports', getReports);
router.put('/reports/:id/resolve', resolveReport);

// Categories Management
router.post('/categories', createCategory);
router.delete('/categories/:id', deleteCategory);

module.exports = router;
