const { Router } = require('express');
const { createBooking, getMyBookings, updateBookingStatus } = require('../controllers/booking.controller');
const { authenticate, authorizeAdmin } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const { createBookingSchema } = require('../validations/booking.validation');

const router = Router();

router.post('/', authenticate, validate(createBookingSchema), createBooking);
router.get('/my-bookings', authenticate, getMyBookings);
router.put('/:id/status', authenticate, authorizeAdmin, updateBookingStatus);

module.exports = router;
