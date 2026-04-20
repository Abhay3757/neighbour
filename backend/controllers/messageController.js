const Message = require('../models/Message');
const Booking = require('../models/Booking');
const Notification = require('../models/Notification');

// @desc    Send a message within a booking conversation
// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res, next) => {
  try {
    const { bookingId, content } = req.body;

    if (!bookingId || !content) {
      res.status(400);
      throw new Error('bookingId and content are required');
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    const isParticipant =
      booking.borrower.toString() === req.user._id.toString() ||
      booking.owner.toString() === req.user._id.toString();

    if (!isParticipant) {
      res.status(403);
      throw new Error('Not authorized to send messages for this booking');
    }

    // Determine the receiver (the other party in the booking)
    const receiverId =
      booking.borrower.toString() === req.user._id.toString()
        ? booking.owner
        : booking.borrower;

    const message = await Message.create({
      booking: bookingId,
      sender: req.user._id,
      receiver: receiverId,
      content,
    });

    await Notification.create({
      user: receiverId,
      type: 'new_message',
      message: `New message from ${req.user.name}`,
      relatedBooking: bookingId,
    });

    await message.populate([
      { path: 'sender', select: 'name avatar' },
      { path: 'receiver', select: 'name avatar' },
    ]);

    res.status(201).json(message);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all messages for a booking
// @route   GET /api/messages/:bookingId
// @access  Private
const getMessages = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    const isParticipant =
      booking.borrower.toString() === req.user._id.toString() ||
      booking.owner.toString() === req.user._id.toString();

    if (!isParticipant) {
      res.status(403);
      throw new Error('Not authorized to view these messages');
    }

    const messages = await Message.find({ booking: req.params.bookingId })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .sort({ createdAt: 1 });

    // Mark unread messages addressed to the current user as read
    await Message.updateMany(
      { booking: req.params.bookingId, receiver: req.user._id, read: false },
      { read: true }
    );

    res.json(messages);
  } catch (error) {
    next(error);
  }
};

module.exports = { sendMessage, getMessages };
