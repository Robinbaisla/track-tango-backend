const { Router } = require('express');
const { sendMessage, getMessages, getConversations } = require('../controllers/message.controller');
const { authenticate } = require('../middlewares/auth');

const router = Router();

router.post('/send', authenticate, sendMessage);
router.get('/conversations', authenticate, getConversations);
router.get('/:connectionId', authenticate, getMessages);

module.exports = router;
