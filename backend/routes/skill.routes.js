const express = require('express');
const router = express.Router();
const {
  createSkill,
  getSkills,
  getSkillById,
  updateSkill,
  deleteSkill,
  getCategories,
  getTrendingSkills
} = require('../controllers/skill.controller');

const { skillValidator } = require('../validators/skill.validator');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const uploadFields = upload.fields([
  { name: 'images', maxCount: 5 },
  { name: 'certificates', maxCount: 2 }
]);

router.route('/')
  .post(protect, uploadFields, skillValidator, createSkill)
  .get(getSkills);

router.get('/trending', getTrendingSkills);
router.get('/categories', getCategories);

router.route('/:id')
  .get(getSkillById)
  .put(protect, uploadFields, skillValidator, updateSkill)
  .delete(protect, deleteSkill);

module.exports = router;
