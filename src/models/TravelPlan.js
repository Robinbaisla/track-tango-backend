const mongoose = require('mongoose');

const { Schema } = mongoose;

const travelPlanSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    destination: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: 500,
    },
    lookingFor: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
    },
    budget: {
      type: String,
      enum: ['Budget', 'Mid-Range', 'Luxury'],
      default: 'Mid-Range',
    },
    travelStyle: {
      type: String,
      enum: [
        'Adventure',
        'Luxury',
        'Budget Backpacking',
        'Photography',
        'Spiritual',
        'Road Trips',
        'Food Explorer',
      ],
      default: 'Adventure',
    },
    requirements: {
      type: [String],
      default: [],
    },
    joinRequests: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User' },
        message: { type: String, default: '' },
        status: {
          type: String,
          enum: ['pending', 'accepted', 'rejected'],
          default: 'pending',
        },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

travelPlanSchema.index({ destination: 1, startDate: 1, isActive: 1 });
travelPlanSchema.index({ userId: 1 });

const TravelPlan = mongoose.model('TravelPlan', travelPlanSchema);

module.exports = { TravelPlan };
