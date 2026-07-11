const Joi = require('joi');

const signupSchema = Joi.object({
  name: Joi.string().min(2).max(50).required().messages({
    'string.min': 'Name must be at least 2 characters',
    'any.required': 'Name is required',
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email',
    'any.required': 'Email is required',
  }),
  phone: Joi.string()
    .pattern(/^[6-9]\d{9}$/)
    .required()
    .messages({
      'string.pattern.base': 'Please provide a valid 10-digit Indian phone number',
      'any.required': 'Phone number is required',
    }),
  password: Joi.string().min(6).max(50).required().messages({
    'string.min': 'Password must be at least 6 characters',
    'any.required': 'Password is required',
  }),
  gender: Joi.string().valid('male', 'female', 'other').required(),
  age: Joi.number().min(18).max(70).required().messages({
    'number.min': 'You must be at least 18 years old',
    'number.max': 'Age cannot exceed 70',
    'any.required': 'Age is required',
  }),
  city: Joi.string().min(2).max(50).required(),
  profileImage: Joi.string().uri().allow('').optional(),
  bio: Joi.string().max(500).allow('').optional(),
  interests: Joi.array().items(Joi.string()).optional(),
  travelStyles: Joi.array().items(Joi.string()).optional(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email',
    'any.required': 'Email is required',
  }),
  password: Joi.string().required().messages({
    'any.required': 'Password is required',
  }),
});

const updateProfileSchema = Joi.object({
  name: Joi.string().min(2).max(50).optional(),
  phone: Joi.string()
    .pattern(/^[6-9]\d{9}$/)
    .optional(),
  gender: Joi.string().valid('male', 'female', 'other').optional(),
  age: Joi.number().min(18).max(70).optional(),
  city: Joi.string().min(2).max(50).optional(),
  profileImage: Joi.string().allow('').optional(),
  bio: Joi.string().max(500).allow('').optional(),
  interests: Joi.array().items(Joi.string()).optional(),
  travelStyles: Joi.array().items(Joi.string()).optional(),
  visitedPlaces: Joi.array().items(Joi.string()).optional(),
  bucketList: Joi.array().items(Joi.string()).optional(),
  emergencyContact: Joi.object({
    name: Joi.string().allow(''),
    phone: Joi.string().allow(''),
    relation: Joi.string().allow(''),
  }).optional(),
});

module.exports = { signupSchema, loginSchema, updateProfileSchema };
