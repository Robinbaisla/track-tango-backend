const { Router } = require('express');
const {
  findTravelPartners,
  sendConnectionRequest,
  acceptConnection,
  getConnections,
} = require('../controllers/connection.controller');
const { authenticate } = require('../middlewares/auth');

const router = Router();

router.get('/find', authenticate, findTravelPartners);
router.post('/send', authenticate, sendConnectionRequest);
router.put('/:connectionId', authenticate, acceptConnection);
router.get('/', authenticate, getConnections);

module.exports = router;
