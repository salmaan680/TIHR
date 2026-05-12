const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');

const getNotifications = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };

  if (req.query.status && req.query.status !== 'all') {
    filter.status = req.query.status;
  }

  const notifications = await Notification.find(filter).sort({ createdAt: -1 });

  res.json({
    items: notifications,
    unreadCount: notifications.filter((item) => item.status === 'unread').length,
  });
});

const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!notification) {
    const error = new Error('Notification not found');
    error.statusCode = 404;
    throw error;
  }

  notification.status = 'read';
  notification.readAt = new Date();
  await notification.save();

  res.json(notification);
});

const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    {
      user: req.user._id,
      status: 'unread',
    },
    {
      status: 'read',
      readAt: new Date(),
    },
  );

  res.json({ message: 'All notifications marked as read' });
});

const getUnreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({
    user: req.user._id,
    status: 'unread',
  });

  res.json({ count });
});

module.exports = {
  getNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
};
