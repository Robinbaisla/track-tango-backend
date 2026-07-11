const { Router } = require('express');
const { signup, login, getProfile, forgotPassword } = require('../controllers/auth.controller');
const { authenticate } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const { signupSchema, loginSchema } = require('../validations/auth.validation');

const router = Router();

router.post('/signup', validate(signupSchema), signup);
router.post('/login', validate(loginSchema), login);
router.get('/profile', authenticate, getProfile);
router.post('/forgot-password', forgotPassword);

module.exports = router;
