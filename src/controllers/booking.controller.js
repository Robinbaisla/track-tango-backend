const { Booking } = require('../models/Booking');
const { Trip } = require('../models/Trip');
const { sendResponse, sendError } = require('../utils/apiResponse');

const createBooking = async (req, res) => {
  try {
    const userId = req.user._id;
    const { tripId, dateSlot, travelers, contactName, contactPhone, contactEmail, specialRequests } =
      req.body;

    // Find trip and validate
    const trip = await Trip.findById(tripId);
    if (!trip) {
      sendError(res, 404, 'Trip not found');
      return;
    }

    // Calculate total amount
    const totalAmount = trip.price * travelers;

    const booking = await Booking.create({
      userId,
      tripId,
      dateSlot,
      travelers,
      totalAmount,
      contactName,
      contactPhone,
      contactEmail,
      specialRequests,
    });

    // Add user to trip's joined users
    await Trip.findByIdAndUpdate(tripId, {
      $addToSet: { joinedUsers: userId },
    });

    sendResponse({
      res,
      statusCode: 201,
      message: 'Booking enquiry submitted successfully! We will contact you shortly.',
      data: { booking },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to create booking');
  }
};

const getMyBookings = async (req, res) => {
  try {
    const userId = req.user._id;
    const { status, page = 1, limit = 10 } = req.query;

    const query = { userId };
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .populate('tripId', 'title slug location images price duration')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    sendResponse({
      res,
      message: 'Bookings retrieved successfully',
      data: { bookings },
      meta: {
        total,
        page: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to get bookings');
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const booking = await Booking.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate('tripId', 'title location');

    if (!booking) {
      sendError(res, 404, 'Booking not found');
      return;
    }

    sendResponse({
      res,
      message: `Booking ${status} successfully`,
      data: { booking },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to update booking');
  }
};

module.exports = { createBooking, getMyBookings, updateBookingStatus };
