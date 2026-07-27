const { body } = require('express-validator');
const validate = require('../middleware/validator');

exports.updateProfileValidator = validate([
  body('name')
    .optional()
    .notEmpty()
    .withMessage('Name cannot be empty')
    .trim(),
  body('phone')
    .optional()
    .trim(),
  body('bio')
    .optional()
    .trim(),
  body('location.city')
    .optional()
    .trim(),
  body('location.country')
    .optional()
    .trim(),
  body('socialLinks.website')
    .optional()
    .trim(),
  body('socialLinks.linkedin')
    .optional()
    .trim(),
  body('socialLinks.github')
    .optional()
    .trim(),
  body('socialLinks.twitter')
    .optional()
    .trim(),
]);
