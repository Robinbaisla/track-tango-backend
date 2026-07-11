const mongoose = require('mongoose');
const { config } = require('./env');

const connectDatabase = async () => {
  try {
    mongoose.connection.on('connected', () => {
      console.log('📦 MongoDB connected successfully');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ MongoDB disconnected');
    });

    await mongoose.connect(config.mongoUri, {
      dbName: 'tracktango',
    });
  } catch (error) {
    console.error('❌ Failed to connect to MongoDB:', error);
    process.exit(1);
  }
};

module.exports = { connectDatabase };
