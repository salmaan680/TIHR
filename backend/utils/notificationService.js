const Notification = require('../models/Notification');
const User = require('../models/User');

const createNotification = async ({
  userId,
  title,
  message,
  type = 'info',
  link = '',
  meta = {},
}) => {
  if (!userId) {
    return null;
  }

  return Notification.create({
    user: userId,
    title,
    message,
    type,
    link,
    meta,
  });
};

const notifyUsers = async ({
  userIds = [],
  title,
  message,
  type = 'info',
  link = '',
  meta = {},
}) => {
  const uniqueUserIds = [...new Set(userIds.map((id) => String(id)))];

  if (!uniqueUserIds.length) {
    return [];
  }

  return Notification.insertMany(
    uniqueUserIds.map((userId) => ({
      user: userId,
      title,
      message,
      type,
      link,
      meta,
    })),
  );
};

const notifyRoles = async ({
  roles = [],
  title,
  message,
  type = 'info',
  link = '',
  meta = {},
}) => {
  const users = await User.find({
    role: { $in: roles },
    isActive: true,
  }).select('_id');

  if (!users.length) {
    return [];
  }

  return notifyUsers({
    userIds: users.map((user) => user._id),
    title,
    message,
    type,
    link,
    meta,
  });
};

module.exports = {
  createNotification,
  notifyUsers,
  notifyRoles,
};
