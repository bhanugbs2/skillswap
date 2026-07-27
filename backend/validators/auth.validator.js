const { body } = require('express-validator');
const validate = require('../middleware/validator');

exports.signupValidator = validate([
  body('name')
    .notEmpty()
    .withMessage('Name is required')
    .trim(),
  body('username')
    .notEmpty()
    .withMessage('Username is required')
    .isLength({ min: 3 })
    .withMessage('Username must be at least 3 characters long')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores')
    .trim(),
  body('email')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('role')
    .optional()
    .isIn(['student', 'teacher'])
    .withMessage('Invalid role. Must be student or teacher'),
]);

exports.loginValidator = validate([
  body('emailOrUsername')
    .notEmpty()
    .withMessage('Email or username is required')
    .trim(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
]);

exports.forgotPasswordValidator = validate([
  body('email')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail(),
]);

exports.resetPasswordValidator = validate([
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
]);

exports.verifyEmailValidator = validate([
  body('email')
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  body('otp')
    .isLength({ min: 6, max: 6 })
    .withMessage('OTP must be exactly 6 digits'),
]);
