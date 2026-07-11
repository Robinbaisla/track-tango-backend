const Joi = require('joi');

const createBookingSchema = Joi.object({
  tripId: Joi.string().required(),
  dateSlot: Joi.object({
    startDate: Joi.date().required(),
    endDate: Joi.date().required(),
  }).required(),
  travelers: Joi.number().min(1).max(20).required(),
  contactName: Joi.string().min(2).max(50).required(),
  contactPhone: Joi.string()
    .pattern(/^[6-9]\d{9}$/)
    .required(),
  contactEmail: Joi.string().email().required(),
  specialRequests: Joi.string().max(500).allow('').optional(),
});

module.exports = { createBookingSchema };
