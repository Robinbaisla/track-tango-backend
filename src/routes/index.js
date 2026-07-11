const { Router } = require('express');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const tripRoutes = require('./trip.routes');
const bookingRoutes = require('./booking.routes');
const connectionRoutes = require('./connection.routes');
const messageRoutes = require('./message.routes');
const travelPlanRoutes = require('./travelPlan.routes');
const adminRoutes = require('./admin.routes');

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/trips', tripRoutes);
router.use('/bookings', bookingRoutes);
router.use('/connections', connectionRoutes);
router.use('/messages', messageRoutes);
router.use('/travel-plans', travelPlanRoutes);
router.use('/admin', adminRoutes);

// Health check
router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Track Tango API is running ❤️✈️',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
