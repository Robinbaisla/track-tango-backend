const { User } = require('../models/User');
const { sendResponse, sendError } = require('../utils/apiResponse');

const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const updates = req.body;

    // Prevent updating email and password through this endpoint
    delete updates.email;
    delete updates.password;
    delete updates.role;

    const user = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      sendError(res, 404, 'User not found');
      return;
    }

    sendResponse({
      res,
      message: 'Profile updated successfully',
      data: { user },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to update profile');
  }
};

const searchTravelers = async (req, res) => {
  try {
    const {
      destination,
      city,
      gender,
      minAge,
      maxAge,
      interests,
      travelStyle,
      page = 1,
      limit = 12,
    } = req.query;

    const query = { role: 'user' };

    if (city) query.city = { $regex: city, $options: 'i' };
    if (gender) query.gender = gender;
    if (minAge || maxAge) {
      query.age = {};
      if (minAge) query.age.$gte = parseInt(minAge);
      if (maxAge) query.age.$lte = parseInt(maxAge);
    }
    if (interests) {
      const interestArr = interests.split(',');
      query.interests = { $in: interestArr };
    }
    if (travelStyle) {
      query.travelStyles = { $in: [travelStyle] };
    }
    if (destination) {
      query.bucketList = { $regex: destination, $options: 'i' };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await User.countDocuments(query);
    const travelers = await User.find(query)
      .select('-password -blockedUsers -emergencyContact')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    sendResponse({
      res,
      message: 'Travelers retrieved successfully',
      data: { travelers },
      meta: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to search travelers');
  }
};

const getTravelerProfile = async (req, res) => {
  try {
    const { id } = req.params;

    const traveler = await User.findById(id).select(
      '-password -blockedUsers -emergencyContact'
    );

    if (!traveler) {
      sendError(res, 404, 'Traveler not found');
      return;
    }

    sendResponse({
      res,
      message: 'Traveler profile retrieved',
      data: { traveler },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to get traveler profile');
  }
};

const blockUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user._id;

    if (userId === currentUserId.toString()) {
      sendError(res, 400, 'You cannot block yourself');
      return;
    }

    await User.findByIdAndUpdate(currentUserId, {
      $addToSet: { blockedUsers: userId },
    });

    sendResponse({
      res,
      message: 'User blocked successfully',
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to block user');
  }
};

const unblockUser = async (req, res) => {
  try {
    const { userId } = req.params;

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { blockedUsers: userId },
    });

    sendResponse({
      res,
      message: 'User unblocked successfully',
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to unblock user');
  }
};

module.exports = { updateProfile, searchTravelers, getTravelerProfile, blockUser, unblockUser };
