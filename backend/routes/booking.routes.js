const express = require('express');
const router = express.Router();
const {
  bookSession,
  acceptRequest,
  rejectRequest,
  cancelRequest,
  rescheduleRequest,
  acceptReschedule,
  rejectReschedule,
  getBookings,
  getSessionByBookingId
} = require('../controllers/booking.controller');

const { bookingValidator, rescheduleValidator } = require('../validators/booking.validator');
const { protect } = require('../middleware/auth');

router.use(protect); // Secure all booking routes

router.route('/')
  .post(bookingValidator, bookSession)
  .get(getBookings);

router.put('/:id/accept', acceptRequest);
router.put('/:id/reject', rejectRequest);
router.put('/:id/cancel', cancelRequest);

router.put('/:id/reschedule', rescheduleValidator, rescheduleRequest);
router.put('/:id/accept-reschedule', acceptReschedule);
router.put('/:id/reject-reschedule', rejectReschedule);

router.get('/:id/session', getSessionByBookingId);

module.exports = router;
