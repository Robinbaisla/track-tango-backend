const mongoose = require('mongoose');

const { Schema } = mongoose;

const tripSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Trip title is required'],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
    },
    images: {
      type: [String],
      required: [true, 'At least one image is required'],
      validate: {
        validator: (v) => v.length > 0,
        message: 'At least one image is required',
      },
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    originalPrice: {
      type: Number,
      default: 0,
    },
    duration: {
      type: String,
      required: [true, 'Duration is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Weekend Trips',
        'Backpacking',
        'Adventure',
        'Bike Trips',
        'Honeymoon',
        'Group Trips',
        'Trekking',
        'Road Trip',
        'Spiritual',
      ],
    },
    overview: {
      type: String,
      required: [true, 'Overview is required'],
    },
    highlights: {
      type: [String],
      default: [],
    },
    itinerary: [
      {
        day: { type: Number, required: true },
        title: { type: String, required: true },
        description: { type: String, required: true },
        activities: [String],
        meals: [String],
        accommodation: { type: String, default: '' },
      },
    ],
    dates: [
      {
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        availableSeats: { type: Number, required: true },
        bookedSeats: { type: Number, default: 0 },
      },
    ],
    inclusions: {
      type: [String],
      default: [],
    },
    exclusions: {
      type: [String],
      default: [],
    },
    pickupPoint: {
      type: String,
      default: '',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Moderate', 'Difficult'],
      default: 'Moderate',
    },
    groupSize: {
      type: Number,
      default: 20,
    },
    minAge: {
      type: Number,
      default: 18,
    },
    joinedUsers: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    rating: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

tripSchema.index({ location: 1, category: 1, price: 1 });
tripSchema.index({ isTrending: 1 });

const Trip = mongoose.model('Trip', tripSchema);

module.exports = { Trip };
