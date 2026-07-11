const { TravelPlan } = require('../models/TravelPlan');
const { sendResponse, sendError } = require('../utils/apiResponse');

const createTravelPlan = async (req, res) => {
  try {
    const userId = req.user._id;
    const planData = { ...req.body, userId };

    const plan = await TravelPlan.create(planData);

    sendResponse({
      res,
      statusCode: 201,
      message: 'Travel plan published! Others can now request to join. 🎒',
      data: { plan },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to create travel plan');
  }
};

const getTravelPlans = async (req, res) => {
  try {
    const { destination, month, travelStyle, page = 1, limit = 12 } = req.query;

    const query = { isActive: true, startDate: { $gte: new Date() } };

    if (destination) query.destination = { $regex: destination, $options: 'i' };
    if (travelStyle) query.travelStyle = travelStyle;
    if (month) {
      const monthNum = parseInt(month);
      const year = new Date().getFullYear();
      query.startDate = {
        $gte: new Date(year, monthNum - 1, 1),
        $lt: new Date(year, monthNum, 1),
      };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await TravelPlan.countDocuments(query);
    const plans = await TravelPlan.find(query)
      .populate('userId', 'name profileImage city age gender interests travelStyles isVerified')
      .populate('joinRequests.userId', 'name profileImage')
      .sort({ startDate: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    sendResponse({
      res,
      message: 'Travel plans retrieved',
      data: { plans },
      meta: {
        total,
        page: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to get travel plans');
  }
};

const requestToJoin = async (req, res) => {
  try {
    const userId = req.user._id;
    const { planId } = req.params;
    const { message } = req.body;

    const plan = await TravelPlan.findById(planId);
    if (!plan) {
      sendError(res, 404, 'Travel plan not found');
      return;
    }

    if (plan.userId.toString() === userId.toString()) {
      sendError(res, 400, 'You cannot join your own plan');
      return;
    }

    // Check if already requested
    const alreadyRequested = plan.joinRequests.some(
      (r) => r.userId.toString() === userId.toString()
    );
    if (alreadyRequested) {
      sendError(res, 409, 'You have already requested to join');
      return;
    }

    // Check capacity
    const acceptedCount = plan.joinRequests.filter(
      (r) => r.status === 'accepted'
    ).length;
    if (acceptedCount >= plan.lookingFor) {
      sendError(res, 400, 'This travel plan is already full');
      return;
    }

    plan.joinRequests.push({
      userId,
      message: message || '',
      status: 'pending',
      createdAt: new Date(),
    });

    await plan.save();

    sendResponse({
      res,
      statusCode: 201,
      message: 'Join request sent! The planner will review your request. 🤝',
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to send join request');
  }
};

const handleJoinRequest = async (req, res) => {
  try {
    const { planId, requestId } = req.params;
    const { action } = req.body; // 'accept' or 'reject'

    const plan = await TravelPlan.findOne({
      _id: planId,
      userId: req.user._id,
    });

    if (!plan) {
      sendError(res, 404, 'Travel plan not found or unauthorized');
      return;
    }

    const request = plan.joinRequests.id(requestId);
    if (!request) {
      sendError(res, 404, 'Join request not found');
      return;
    }

    request.status = action === 'accept' ? 'accepted' : 'rejected';
    await plan.save();

    sendResponse({
      res,
      message: `Join request ${request.status}`,
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to handle join request');
  }
};

const getMyTravelPlans = async (req, res) => {
  try {
    const plans = await TravelPlan.find({ userId: req.user._id })
      .populate('joinRequests.userId', 'name profileImage city age')
      .sort({ createdAt: -1 });

    sendResponse({
      res,
      message: 'Your travel plans retrieved',
      data: { plans },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to get your travel plans');
  }
};

module.exports = { createTravelPlan, getTravelPlans, requestToJoin, handleJoinRequest, getMyTravelPlans };
