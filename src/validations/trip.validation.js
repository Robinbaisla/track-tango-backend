const Joi = require('joi');

const createTripSchema = Joi.object({
  title: Joi.string().min(5).max(200).required(),
  location: Joi.string().required(),
  state: Joi.string().required(),
  images: Joi.array().items(Joi.string()).min(1).required(),
  price: Joi.number().min(0).required(),
  originalPrice: Joi.number().min(0).optional(),
  duration: Joi.string().required(),
  category: Joi.string()
    .valid(
      'Weekend Trips',
      'Backpacking',
      'Adventure',
      'Bike Trips',
      'Honeymoon',
      'Group Trips',
      'Trekking',
      'Road Trip',
      'Spiritual'
    )
    .required(),
  overview: Joi.string().min(20).required(),
  highlights: Joi.array().items(Joi.string()).optional(),
  itinerary: Joi.array()
    .items(
      Joi.object({
        day: Joi.number().required(),
        title: Joi.string().required(),
        description: Joi.string().required(),
        activities: Joi.array().items(Joi.string()).optional(),
        meals: Joi.array().items(Joi.string()).optional(),
        accommodation: Joi.string().allow('').optional(),
      })
    )
    .optional(),
  dates: Joi.array()
    .items(
      Joi.object({
        startDate: Joi.date().required(),
        endDate: Joi.date().required(),
        availableSeats: Joi.number().min(1).required(),
      })
    )
    .optional(),
  inclusions: Joi.array().items(Joi.string()).optional(),
  exclusions: Joi.array().items(Joi.string()).optional(),
  pickupPoint: Joi.string().allow('').optional(),
  difficulty: Joi.string().valid('Easy', 'Moderate', 'Difficult').optional(),
  groupSize: Joi.number().min(1).optional(),
  minAge: Joi.number().min(0).optional(),
  isTrending: Joi.boolean().optional(),
});

const updateTripSchema = createTripSchema.fork(
  ['title', 'location', 'state', 'images', 'price', 'duration', 'category', 'overview'],
  (schema) => schema.optional()
);

module.exports = { createTripSchema, updateTripSchema };
