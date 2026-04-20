const Booking = require('../models/Booking');
const Item = require('../models/Item');
const Notification = require('../models/Notification');

// Internal helper to create a notification
const createNotification = async (userId, type, message, bookingId = null, itemId = null) => {
  await Notification.create({
    user: userId,
    type,
    message,
    relatedBooking: bookingId,
    relatedItem: itemId,
  });
};

// @desc    Create a booking request
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res, next) => {
  try {
    const { itemId, startDate, endDate, message } = req.body;

    if (!itemId || !startDate || !endDate) {
      res.status(400);
      throw new Error('itemId, startDate, and endDate are required');
    }

    const item = await Item.findById(itemId);
    if (!item) {
      res.status(404);
      throw new Error('Item not found');
    }

    if (!item.availability) {
      res.status(400);
      throw new Error('This item is currently not available');
    }

    if (item.owner.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot book your own item');
    }

    // Check for date overlap with existing active bookings
    const overlap = await Booking.findOne({
      item: itemId,
      status: { $in: ['pending', 'approved'] },
      startDate: { $lte: new Date(endDate) },
      endDate: { $gte: new Date(startDate) },
    });

    if (overlap) {
      res.status(400);
      throw new Error('Item is already booked during this period');
    }

    const booking = await Booking.create({
      item: itemId,
      borrower: req.user._id,
      owner: item.owner,
      startDate,
      endDate,
      message: message || '',
    });

    await createNotification(
      item.owner,
      'booking_request',
      `${req.user.name} requested to borrow "${item.name}"`,
      booking._id,
      item._id
    );

    await booking.populate([
      'item',
      { path: 'borrower', select: 'name avatar rating' },
      { path: 'owner', select: 'name avatar rating' },
    ]);

    res.status(201).json(booking);
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single booking by ID
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('item')
      .populate('borrower', 'name avatar rating email location')
      .populate('owner', 'name avatar rating email location');

    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    const isParticipant =
      booking.borrower._id.toString() === req.user._id.toString() ||
      booking.owner._id.toString() === req.user._id.toString();

    if (!isParticipant) {
      res.status(403);
      throw new Error('Not authorized to view this booking');
    }

    res.json(booking);
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking status (approve / reject / return / cancel)
// @route   PUT /api/bookings/:id/status
// @access  Private
const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['approved', 'rejected', 'returned', 'cancelled'];

    if (!validStatuses.includes(status)) {
      res.status(400);
      throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }

    const booking = await Booking.findById(req.params.id).populate('item', 'name _id');
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    const isOwner = booking.owner.toString() === req.user._id.toString();
    const isBorrower = booking.borrower.toString() === req.user._id.toString();

    if (['approved', 'rejected', 'returned'].includes(status) && !isOwner) {
      res.status(403);
      throw new Error('Only the item owner can perform this action');
    }

    if (status === 'cancelled' && !isBorrower) {
      res.status(403);
      throw new Error('Only the borrower can cancel a booking');
    }

    booking.status = status;
    await booking.save();

    // Side effects per status
    if (status === 'approved') {
      await Item.findByIdAndUpdate(booking.item._id, { availability: false });
      await createNotification(
        booking.borrower,
        'booking_approved',
        `Your booking request for "${booking.item.name}" has been approved!`,
        booking._id,
        booking.item._id
      );
    } else if (status === 'rejected') {
      await createNotification(
        booking.borrower,
        'booking_rejected',
        `Your booking request for "${booking.item.name}" was rejected.`,
        booking._id,
        booking.item._id
      );
    } else if (status === 'returned') {
      await Item.findByIdAndUpdate(booking.item._id, { availability: true });
      await createNotification(
        booking.borrower,
        'booking_returned',
        `"${booking.item.name}" has been marked as returned. Please leave a review!`,
        booking._id,
        booking.item._id
      );
    } else if (status === 'cancelled') {
      await Item.findByIdAndUpdate(booking.item._id, { availability: true });
    }

    await booking.populate([
      'item',
      { path: 'borrower', select: 'name avatar rating' },
      { path: 'owner', select: 'name avatar rating' },
    ]);

    res.json(booking);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bookings for the current user
// @route   GET /api/bookings?role=borrower|lender
// @access  Private
const getMyBookings = async (req, res, next) => {
  try {
    const { role } = req.query;

    let filter = {};
    if (role === 'borrower') {
      filter.borrower = req.user._id;
    } else if (role === 'lender') {
      filter.owner = req.user._id;
    } else {
      filter.$or = [{ borrower: req.user._id }, { owner: req.user._id }];
    }

    const bookings = await Booking.find(filter)
      .populate('item', 'name images category depositAmount')
      .populate('borrower', 'name avatar rating')
      .populate('owner', 'name avatar rating')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    next(error);
  }
};

module.exports = { createBooking, getBookingById, updateBookingStatus, getMyBookings };
