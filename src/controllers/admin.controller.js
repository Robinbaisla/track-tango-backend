const { User } = require('../models/User');
const { Trip } = require('../models/Trip');
const { Booking } = require('../models/Booking');
const { Report } = require('../models/Report');
const { sendResponse, sendError } = require('../utils/apiResponse');

const getDashboardStats = async (_req, res) => {
  try {
    const [totalUsers, totalTrips, totalBookings, pendingBookings, totalReports] =
      await Promise.all([
        User.countDocuments({ role: 'user' }),
        Trip.countDocuments({ isActive: true }),
        Booking.countDocuments(),
        Booking.countDocuments({ status: 'pending' }),
        Report.countDocuments({ status: 'pending' }),
      ]);

    const recentBookings = await Booking.find()
      .populate('userId', 'name email')
      .populate('tripId', 'title location')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentUsers = await User.find()
      .select('name email city profileImage createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    // Revenue calculation
    const confirmedBookings = await Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
    ]);
    const totalRevenue = confirmedBookings[0]?.totalRevenue || 0;

    sendResponse({
      res,
      message: 'Dashboard stats retrieved',
      data: {
        stats: {
          totalUsers,
          totalTrips,
          totalBookings,
          pendingBookings,
          totalRevenue,
          totalReports,
        },
        recentBookings,
        recentUsers,
      },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to get dashboard stats');
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;

    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password -blockedUsers')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    sendResponse({
      res,
      message: 'Users retrieved',
      data: { users },
      meta: {
        total,
        page: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to get users');
  }
};

const getAllBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const query = {};
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .populate('userId', 'name email phone')
      .populate('tripId', 'title location price')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    sendResponse({
      res,
      message: 'All bookings retrieved',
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

const getReports = async (req, res) => {
  try {
    const { status = 'pending' } = req.query;

    const reports = await Report.find({ status: status })
      .populate('reportedBy', 'name email')
      .populate('reportedUser', 'name email profileImage')
      .sort({ createdAt: -1 });

    sendResponse({
      res,
      message: 'Reports retrieved',
      data: { reports },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to get reports');
  }
};

const handleReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    const report = await Report.findByIdAndUpdate(
      id,
      { status, adminNotes },
      { new: true }
    );

    if (!report) {
      sendError(res, 404, 'Report not found');
      return;
    }

    sendResponse({
      res,
      message: `Report ${status}`,
      data: { report },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to handle report');
  }
};

const verifyUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByIdAndUpdate(
      userId,
      { isVerified: true },
      { new: true }
    );

    if (!user) {
      sendError(res, 404, 'User not found');
      return;
    }

    sendResponse({
      res,
      message: 'User verified successfully ✅',
      data: { user },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to verify user');
  }
};

module.exports = { getDashboardStats, getAllUsers, getAllBookings, getReports, handleReport, verifyUser };
