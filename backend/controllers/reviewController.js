const Review = require('../models/Review');
const Booking = require('../models/Booking');

// @desc    Create a review after a booking is returned
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res, next) => {
  try {
    const { bookingId, rating, comment } = req.body;

    if (!bookingId || !rating) {
      res.status(400);
      throw new Error('bookingId and rating are required');
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    if (booking.status !== 'returned') {
      res.status(400);
      throw new Error('Reviews can only be submitted after the item has been returned');
    }

    const isBorrower = booking.borrower.toString() === req.user._id.toString();
    const isOwner = booking.owner.toString() === req.user._id.toString();

    if (!isBorrower && !isOwner) {
      res.status(403);
      throw new Error('Not authorized to review this booking');
    }

    // Guard against double-reviewing
    if (isBorrower && booking.borrowerReviewed) {
      res.status(400);
      throw new Error('You have already reviewed this booking');
    }
    if (isOwner && booking.lenderReviewed) {
      res.status(400);
      throw new Error('You have already reviewed this booking');
    }

    const reviewee = isBorrower ? booking.owner : booking.borrower;
    const type = isBorrower ? 'borrower-to-lender' : 'lender-to-borrower';

    const review = await Review.create({
      reviewer: req.user._id,
      reviewee,
      booking: bookingId,
      rating,
      comment: comment || '',
      type,
    });

    // Mark as reviewed so the user can't review again
    if (isBorrower) {
      booking.borrowerReviewed = true;
    } else {
      booking.lenderReviewed = true;
    }
    await booking.save();

    await review.populate([
      { path: 'reviewer', select: 'name avatar' },
      { path: 'reviewee', select: 'name avatar' },
    ]);

    res.status(201).json(review);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews for a specific user
// @route   GET /api/reviews/user/:userId
// @access  Public
const getUserReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate('reviewer', 'name avatar')
      .populate({ path: 'booking', select: 'startDate endDate item', populate: { path: 'item', select: 'name' } })
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    next(error);
  }
};

module.exports = { createReview, getUserReviews };
