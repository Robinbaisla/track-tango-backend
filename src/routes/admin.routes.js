const { Router } = require('express');
const {
  getDashboardStats,
  getAllUsers,
  getAllBookings,
  getReports,
  handleReport,
  verifyUser,
} = require('../controllers/admin.controller');
const { authenticate, authorizeAdmin } = require('../middlewares/auth');

const router = Router();

// All admin routes require authentication + admin role
router.use(authenticate, authorizeAdmin);

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.get('/bookings', getAllBookings);
router.get('/reports', getReports);
router.put('/reports/:id', handleReport);
router.put('/verify-user/:userId', verifyUser);

module.exports = router;
