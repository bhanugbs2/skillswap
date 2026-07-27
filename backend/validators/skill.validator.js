const { body } = require('express-validator');
const validate = require('../middleware/validator');

exports.skillValidator = validate([
  body('title')
    .notEmpty()
    .withMessage('Skill title is required')
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters')
    .trim(),
  body('description')
    .notEmpty()
    .withMessage('Skill description is required')
    .isLength({ min: 20 })
    .withMessage('Description must be at least 20 characters long')
    .trim(),
  body('category')
    .notEmpty()
    .withMessage('Category ID is required')
    .isMongoId()
    .withMessage('Invalid Category ID format'),
  body('experienceLevel')
    .isIn(['beginner', 'intermediate', 'expert'])
    .withMessage('Experience level must be beginner, intermediate, or expert'),
  body('language')
    .notEmpty()
    .withMessage('Teaching language is required')
    .trim(),
  body('availability')
    .notEmpty()
    .withMessage('General availability is required')
    .trim(),
]);
