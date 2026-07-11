const { Connection } = require('../models/Connection');
const { User } = require('../models/User');
const { sendResponse, sendError } = require('../utils/apiResponse');
const { calculateMatchPercentage } = require('../utils/matchAlgorithm');

const findTravelPartners = async (req, res) => {
  try {
    const currentUser = req.user;
    const {
      destination,
      gender,
      minAge,
      maxAge,
      travelStyle,
      interests,
      city,
      page = 1,
      limit = 12,
    } = req.query;

    const query = {
      _id: { $ne: currentUser._id, $nin: currentUser.blockedUsers || [] },
      role: 'user',
    };

    if (gender && gender !== 'all') query.gender = gender;
    if (minAge || maxAge) {
      query.age = {};
      if (minAge) query.age.$gte = parseInt(minAge);
      if (maxAge) query.age.$lte = parseInt(maxAge);
    }
    if (city) query.city = { $regex: city, $options: 'i' };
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
    const potentialPartners = await User.find(query)
      .select('-password -blockedUsers -emergencyContact')
      .skip(skip)
      .limit(parseInt(limit));

    // Calculate match percentage for each partner
    const partnersWithMatch = potentialPartners.map((partner) => {
      const matchResult = calculateMatchPercentage(currentUser, partner, {
        destination: destination,
        travelStyle: travelStyle,
      });

      return {
        ...partner.toObject(),
        matchPercentage: matchResult.matchPercentage,
        matchReasons: matchResult.matchReasons,
      };
    });

    // Sort by match percentage
    partnersWithMatch.sort((a, b) => b.matchPercentage - a.matchPercentage);

    sendResponse({
      res,
      message: `${total} travelers found`,
      data: { partners: partnersWithMatch },
      meta: {
        total,
        page: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        destination: destination || 'Any',
      },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to find travel partners');
  }
};

const sendConnectionRequest = async (req, res) => {
  try {
    const senderId = req.user._id;
    const { receiverId, message, destination } = req.body;

    if (senderId.toString() === receiverId) {
      sendError(res, 400, 'You cannot connect with yourself');
      return;
    }

    // Check if connection already exists
    const existingConnection = await Connection.findOne({
      $or: [
        { sender: senderId, receiver: receiverId },
        { sender: receiverId, receiver: senderId },
      ],
    });

    if (existingConnection) {
      sendError(res, 409, 'Connection request already exists');
      return;
    }

    // Check if receiver has blocked sender
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      sendError(res, 404, 'User not found');
      return;
    }

    if (receiver.blockedUsers?.includes(senderId)) {
      sendError(res, 403, 'Cannot send connection request');
      return;
    }

    // Calculate match percentage
    const sender = await User.findById(senderId);
    const matchResult = calculateMatchPercentage(sender, receiver, {
      destination,
    });

    const connection = await Connection.create({
      sender: senderId,
      receiver: receiverId,
      message,
      matchPercentage: matchResult.matchPercentage,
      commonDestination: destination || '',
    });

    sendResponse({
      res,
      statusCode: 201,
      message: 'Connection request sent successfully! 🤝',
      data: { connection },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to send connection request');
  }
};

const acceptConnection = async (req, res) => {
  try {
    const { connectionId } = req.params;
    const { action } = req.body; // 'accept' or 'reject'

    const connection = await Connection.findOne({
      _id: connectionId,
      receiver: req.user._id,
      status: 'pending',
    });

    if (!connection) {
      sendError(res, 404, 'Connection request not found');
      return;
    }

    connection.status = action === 'accept' ? 'accepted' : 'rejected';
    await connection.save();

    sendResponse({
      res,
      message: `Connection request ${connection.status}`,
      data: { connection },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to update connection');
  }
};

const getConnections = async (req, res) => {
  try {
    const userId = req.user._id;
    const { status = 'accepted' } = req.query;

    const connections = await Connection.find({
      $or: [{ sender: userId }, { receiver: userId }],
      status: status,
    })
      .populate('sender', 'name profileImage city age interests')
      .populate('receiver', 'name profileImage city age interests')
      .sort({ updatedAt: -1 });

    sendResponse({
      res,
      message: 'Connections retrieved',
      data: { connections },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to get connections');
  }
};

module.exports = { findTravelPartners, sendConnectionRequest, acceptConnection, getConnections };
