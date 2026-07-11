const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      required: [true, 'Gender is required'],
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: 18,
      max: 70,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    profileImage: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      default: '',
      maxlength: 500,
    },
    interests: {
      type: [String],
      default: [],
      enum: [
        'Adventure',
        'Mountains',
        'Beaches',
        'Road Trips',
        'Backpacking',
        'Photography',
        'Trekking',
        'Culture',
        'Wildlife',
        'Water Sports',
        'Camping',
        'Nightlife',
      ],
    },
    travelStyles: {
      type: [String],
      default: [],
      enum: [
        'Adventure',
        'Luxury',
        'Budget Backpacking',
        'Photography',
        'Spiritual',
        'Road Trips',
        'Food Explorer',
      ],
    },
    visitedPlaces: {
      type: [String],
      default: [],
    },
    bucketList: {
      type: [String],
      default: [],
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    emergencyContact: {
      name: { type: String, default: '' },
      phone: { type: String, default: '' },
      relation: { type: String, default: '' },
    },
    blockedUsers: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Index for search
userSchema.index({ city: 1, interests: 1, age: 1 });

const User = mongoose.model('User', userSchema);

module.exports = { User };
