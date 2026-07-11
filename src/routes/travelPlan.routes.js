const { Router } = require('express');
const {
  createTravelPlan,
  getTravelPlans,
  requestToJoin,
  handleJoinRequest,
  getMyTravelPlans,
} = require('../controllers/travelPlan.controller');
const { authenticate } = require('../middlewares/auth');

const router = Router();

router.get('/', getTravelPlans);
router.post('/', authenticate, createTravelPlan);
router.get('/my-plans', authenticate, getMyTravelPlans);
router.post('/:planId/join', authenticate, requestToJoin);
router.put('/:planId/requests/:requestId', authenticate, handleJoinRequest);

module.exports = router;
