const { body } = require('express-validator');
const validate = require('../middleware/validator');

exports.reviewValidator = validate([
  body('bookingId')
    .notEmpty()
    .withMessage('Booking ID is required')
    .isMongoId()
    .withMessage('Invalid Booking ID format'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5'),
  body('reviewText')
    .notEmpty()
    .withMessage('Review comment is required')
    .isLength({ min: 5 })
    .withMessage('Review text must be at least 5 characters long')
    .trim(),
  body('type')
    .isIn(['teacher_rating', 'student_rating'])
    .withMessage('Type must be teacher_rating or student_rating'),
]);
