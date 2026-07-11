const mongoose = require('mongoose');

const { Schema } = mongoose;

const connectionSchema = new Schema(
  {
    sender: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiver: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
    matchPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    commonDestination: {
      type: String,
      default: '',
    },
    message: {
      type: String,
      default: '',
      maxlength: 300,
    },
  },
  {
    timestamps: true,
  }
);

connectionSchema.index({ sender: 1, receiver: 1 }, { unique: true });
connectionSchema.index({ receiver: 1, status: 1 });

const Connection = mongoose.model('Connection', connectionSchema);

module.exports = { Connection };
