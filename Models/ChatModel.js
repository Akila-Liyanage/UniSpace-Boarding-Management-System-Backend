const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ChatMessageSchema = new Schema(
    {
        boardingId:    { type: String, required: true },
        boardingTitle: { type: String, default: '' },
        senderId:      { type: String, required: true },
        senderName:    { type: String, default: '' },
        senderEmail:   { type: String, default: '' },
        ownerId:       { type: String, required: true },
        message:       { type: String, required: true },
        isRead:        { type: Boolean, default: false },
    },
    { timestamps: true }
);

module.exports = mongoose.model("ChatMessage", ChatMessageSchema);
