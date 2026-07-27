const express = require('express');
const router = express.Router();
const { sendMessage, getChats, getChatHistory } = require('../controllers/chat.controller');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect); // Secure all chat routes

router.post('/', upload.single('image'), sendMessage);
router.get('/threads', getChats);
router.get('/messages/:receiverId', getChatHistory);

module.exports = router;
