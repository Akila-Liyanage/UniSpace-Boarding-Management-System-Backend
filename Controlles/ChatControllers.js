const ChatMessage = require('../Models/ChatModel');

// Send a message from student to boarding owner
const sendMessage = async (req, res) => {
    try {
        const { boardingId, boardingTitle, senderId, senderName, senderEmail, ownerId, message } = req.body;

        if (!boardingId || !senderId || !ownerId || !message) {
            return res.status(400).json({ error: 'boardingId, senderId, ownerId and message are required.' });
        }

        const msg = new ChatMessage({
            boardingId,
            boardingTitle: boardingTitle || '',
            senderId,
            senderName:  senderName  || '',
            senderEmail: senderEmail || '',
            ownerId,
            message,
        });

        await msg.save();
        res.status(201).json({ success: true, message: msg });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get all messages received by a landlord (owner)
const getMessagesByOwner = async (req, res) => {
    try {
        const { ownerId } = req.params;
        const messages = await ChatMessage.find({ ownerId }).sort({ createdAt: -1 });
        res.json({ messages });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Mark a single message as read
const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        await ChatMessage.findByIdAndUpdate(id, { isRead: true });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { sendMessage, getMessagesByOwner, markAsRead };
