const { Router } = require('express');
const {
  updateProfile,
  searchTravelers,
  getTravelerProfile,
  blockUser,
  unblockUser,
} = require('../controllers/user.controller');
const { authenticate } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const { updateProfileSchema } = require('../validations/auth.validation');

const router = Router();

router.get('/search', searchTravelers);
router.get('/:id', getTravelerProfile);
router.put('/profile', authenticate, validate(updateProfileSchema), updateProfile);
router.post('/block/:userId', authenticate, blockUser);
router.delete('/block/:userId', authenticate, unblockUser);

module.exports = router;
