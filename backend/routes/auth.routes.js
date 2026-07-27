const express = require('express');
const router = express.Router();
const {
  signup,
  verifyEmail,
  resendOTP,
  login,
  forgotPassword,
  resetPassword,
  logout,
  getMe
} = require('../controllers/auth.controller');

const {
  signupValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  verifyEmailValidator
} = require('../validators/auth.validator');

const { protect } = require('../middleware/auth');

router.post('/signup', signupValidator, signup);
router.post('/verify-email', verifyEmailValidator, verifyEmail);
router.post('/resend-otp', resendOTP);
router.post('/login', loginValidator, login);
router.post('/forgot-password', forgotPasswordValidator, forgotPassword);
router.put('/reset-password/:resetToken', resetPasswordValidator, resetPassword);
router.get('/logout', logout);
router.get('/me', protect, getMe);

module.exports = router;
