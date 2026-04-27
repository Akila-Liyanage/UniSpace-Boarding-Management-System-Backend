const Notification = require('../Models/NotificationModel');

const createNotification = async ({
  recipientEmail = '',
  recipientRole = '',
  type = 'info',
  title,
  message,
  meta = {},
}) => {
  if (!title || !message) return null;
  if (!recipientEmail && !recipientRole) return null;

  try {
    return await Notification.create({
      recipientEmail,
      recipientRole,
      type,
      title,
      message,
      meta,
    });
  } catch (error) {
    console.error('Failed to create notification:', error);
    return null;
  }
};

const getNotificationsForUser = async (req, res) => {
  const { email, role } = req.query;

  if (!email && !role) {
    return res.status(400).json({ success: false, message: 'email or role query parameter is required' });
  }

  try {
    const filters = [];
    if (email) filters.push({ recipientEmail: email });
    if (role) filters.push({ recipientRole: role });

    const notifications = await Notification.find(
      filters.length === 1 ? filters[0] : { $or: filters }
    ).sort({ createdAt: -1 });

    return res.status(200).json({ success: true, notifications });
  } catch (error) {
    console.error('Failed to fetch notifications:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch notifications' });
  }
};

module.exports = { createNotification, getNotificationsForUser };
