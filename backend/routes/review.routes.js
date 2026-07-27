const express = require('express');
const router = express.Router();
const { submitReview, getUserReviews } = require('../controllers/review.controller');
const { reviewValidator } = require('../validators/review.validator');
const { protect } = require('../middleware/auth');

router.post('/', protect, reviewValidator, submitReview);
router.get('/user/:userId', getUserReviews);

module.exports = router;
