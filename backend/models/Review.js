const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reviewee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    comment: {
      type: String,
      default: '',
      maxlength: [500, 'Comment cannot exceed 500 characters'],
    },
    type: {
      type: String,
      enum: ['borrower-to-lender', 'lender-to-borrower'],
      required: true,
    },
  },
  { timestamps: true }
);

// Prevent duplicate reviews for the same booking + direction
reviewSchema.index({ reviewer: 1, booking: 1, type: 1 }, { unique: true });

// Recalculate the reviewee's average rating after each review is saved
reviewSchema.statics.calcAverageRating = async function (revieweeId) {
  const stats = await this.aggregate([
    { $match: { reviewee: revieweeId } },
    {
      $group: {
        _id: '$reviewee',
        avgRating: { $avg: '$rating' },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await mongoose.model('User').findByIdAndUpdate(revieweeId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      numReviews: stats[0].numReviews,
    });
  } else {
    await mongoose.model('User').findByIdAndUpdate(revieweeId, {
      rating: 0,
      numReviews: 0,
    });
  }
};

reviewSchema.post('save', function () {
  this.constructor.calcAverageRating(this.reviewee);
});

module.exports = mongoose.model('Review', reviewSchema);
