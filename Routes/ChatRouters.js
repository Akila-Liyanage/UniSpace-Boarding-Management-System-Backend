const express = require('express');
const router = express.Router();
const ChatController = require('../Controlles/ChatControllers');

// Student sends a message to a boarding owner
router.post('/send', ChatController.sendMessage);

// Landlord fetches all received messages
router.get('/owner/:ownerId', ChatController.getMessagesByOwner);

// Mark a message as read
router.put('/:id/read', ChatController.markAsRead);

module.exports = router;
