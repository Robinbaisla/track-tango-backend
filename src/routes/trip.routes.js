const { Router } = require('express');
const {
  createTrip,
  getTrips,
  getTripBySlug,
  getTrendingTrips,
  updateTrip,
  deleteTrip,
} = require('../controllers/trip.controller');
const { authenticate, authorizeAdmin } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const { createTripSchema, updateTripSchema } = require('../validations/trip.validation');

const router = Router();

router.get('/', getTrips);
router.get('/trending', getTrendingTrips);
router.get('/:slug', getTripBySlug);
router.post('/', authenticate, authorizeAdmin, validate(createTripSchema), createTrip);
router.put('/:id', authenticate, authorizeAdmin, validate(updateTripSchema), updateTrip);
router.delete('/:id', authenticate, authorizeAdmin, deleteTrip);

module.exports = router;
