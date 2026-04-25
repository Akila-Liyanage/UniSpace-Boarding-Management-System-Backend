const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema(
  {
    recipientEmail: { type: String, default: '' },
    recipientRole: { type: String, default: '' },
    type: { type: String, default: 'info' },
    title: { type: String, required: true },
    message: { type: String, required: true },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', NotificationSchema);
