const express = require('express');
const router = express.Router();
const {
  createBooking,
  getBookingById,
  updateBookingStatus,
  getMyBookings,
} = require('../controllers/bookingController');
const { protect } = require('../middleware/auth');

router.route('/').get(protect, getMyBookings).post(protect, createBooking);

router.route('/:id').get(protect, getBookingById);

router.route('/:id/status').put(protect, updateBookingStatus);

module.exports = router;
