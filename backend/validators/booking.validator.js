const { body } = require('express-validator');
const validate = require('../middleware/validator');

exports.bookingValidator = validate([
  body('skillId')
    .notEmpty()
    .withMessage('Skill ID is required')
    .isMongoId()
    .withMessage('Invalid Skill ID format'),
  body('date')
    .notEmpty()
    .withMessage('Booking date is required')
    .isISO8601()
    .withMessage('Date must be in a valid ISO format (YYYY-MM-DD)'),
  body('timeSlot.start')
    .notEmpty()
    .withMessage('Start time is required')
    .matches(/^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Start time must be in HH:MM format'),
  body('timeSlot.end')
    .notEmpty()
    .withMessage('End time is required')
    .matches(/^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('End time must be in HH:MM format'),
]);

exports.rescheduleValidator = validate([
  body('date')
    .notEmpty()
    .withMessage('Reschedule date is required')
    .isISO8601()
    .withMessage('Date must be in a valid ISO format (YYYY-MM-DD)'),
  body('timeSlot.start')
    .notEmpty()
    .withMessage('Start time is required')
    .matches(/^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Start time must be in HH:MM format'),
  body('timeSlot.end')
    .notEmpty()
    .withMessage('End time is required')
    .matches(/^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('End time must be in HH:MM format'),
  body('reason')
    .notEmpty()
    .withMessage('Reason for rescheduling is required')
    .trim(),
]);
