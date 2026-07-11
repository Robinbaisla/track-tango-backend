const slugify = require('slugify');
const { Trip } = require('../models/Trip');
const { sendResponse, sendError } = require('../utils/apiResponse');

const createTrip = async (req, res) => {
  try {
    const tripData = req.body;
    tripData.slug = slugify(tripData.title, { lower: true, strict: true });

    // Ensure unique slug
    const existingSlug = await Trip.findOne({ slug: tripData.slug });
    if (existingSlug) {
      tripData.slug = `${tripData.slug}-${Date.now()}`;
    }

    const trip = await Trip.create(tripData);

    sendResponse({
      res,
      statusCode: 201,
      message: 'Trip created successfully',
      data: { trip },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to create trip');
  }
};

const getTrips = async (req, res) => {
  try {
    const {
      location,
      category,
      minPrice,
      maxPrice,
      duration,
      month,
      search,
      sort = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 12,
    } = req.query;

    const query = { isActive: true };

    if (location) query.location = { $regex: location, $options: 'i' };
    if (category) query.category = category;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseInt(minPrice);
      if (maxPrice) query.price.$lte = parseInt(maxPrice);
    }
    if (duration) query.duration = { $regex: duration, $options: 'i' };
    if (month) {
      const monthNum = parseInt(month);
      query['dates.startDate'] = {
        $gte: new Date(new Date().getFullYear(), monthNum - 1, 1),
        $lt: new Date(new Date().getFullYear(), monthNum, 1),
      };
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { state: { $regex: search, $options: 'i' } },
      ];
    }

    const sortObj = {};
    sortObj[sort] = order === 'asc' ? 1 : -1;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Trip.countDocuments(query);
    const trips = await Trip.find(query)
      .populate('joinedUsers', 'name profileImage')
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));

    sendResponse({
      res,
      message: 'Trips retrieved successfully',
      data: { trips },
      meta: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to get trips');
  }
};

const getTripBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const trip = await Trip.findOne({ slug, isActive: true }).populate(
      'joinedUsers',
      'name profileImage city age'
    );

    if (!trip) {
      sendError(res, 404, 'Trip not found');
      return;
    }

    sendResponse({
      res,
      message: 'Trip details retrieved',
      data: { trip },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to get trip');
  }
};

const getTrendingTrips = async (_req, res) => {
  try {
    const trips = await Trip.find({ isActive: true, isTrending: true })
      .populate('joinedUsers', 'name profileImage')
      .sort({ rating: -1 })
      .limit(8);

    sendResponse({
      res,
      message: 'Trending trips retrieved',
      data: { trips },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to get trending trips');
  }
};

const updateTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (updates.title) {
      updates.slug = slugify(updates.title, { lower: true, strict: true });
    }

    const trip = await Trip.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!trip) {
      sendError(res, 404, 'Trip not found');
      return;
    }

    sendResponse({
      res,
      message: 'Trip updated successfully',
      data: { trip },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to update trip');
  }
};

const deleteTrip = async (req, res) => {
  try {
    const { id } = req.params;

    const trip = await Trip.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!trip) {
      sendError(res, 404, 'Trip not found');
      return;
    }

    sendResponse({
      res,
      message: 'Trip deleted successfully',
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to delete trip');
  }
};

module.exports = { createTrip, getTrips, getTripBySlug, getTrendingTrips, updateTrip, deleteTrip };
