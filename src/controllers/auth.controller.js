const { User } = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { sendResponse, sendError } = require('../utils/apiResponse');

const signup = async (req, res) => {
  try {
    const { email } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      sendError(res, 409, 'User with this email already exists');
      return;
    }

    const user = await User.create(req.body);
    const token = generateToken(user._id, user.role);

    sendResponse({
      res,
      statusCode: 201,
      message: 'Account created successfully! Welcome to Track Tango ❤️✈️',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          gender: user.gender,
          age: user.age,
          city: user.city,
          profileImage: user.profileImage,
          bio: user.bio,
          interests: user.interests,
          travelStyles: user.travelStyles,
          role: user.role,
          isVerified: user.isVerified,
        },
        token,
      },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to create account');
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      sendError(res, 401, 'Invalid email or password');
      return;
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      sendError(res, 401, 'Invalid email or password');
      return;
    }

    const token = generateToken(user._id, user.role);

    sendResponse({
      res,
      message: 'Login successful! Welcome back ✈️',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          gender: user.gender,
          age: user.age,
          city: user.city,
          profileImage: user.profileImage,
          bio: user.bio,
          interests: user.interests,
          travelStyles: user.travelStyles,
          visitedPlaces: user.visitedPlaces,
          bucketList: user.bucketList,
          role: user.role,
          isVerified: user.isVerified,
        },
        token,
      },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Login failed');
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      sendError(res, 404, 'User not found');
      return;
    }

    sendResponse({
      res,
      message: 'Profile retrieved successfully',
      data: { user },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to get profile');
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if email exists
      sendResponse({
        res,
        message:
          'If an account with this email exists, a password reset link has been sent.',
      });
      return;
    }

    // In production, send email with reset token
    // For now, just acknowledge
    sendResponse({
      res,
      message:
        'If an account with this email exists, a password reset link has been sent.',
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to process request');
  }
};

module.exports = { signup, login, getProfile, forgotPassword };
