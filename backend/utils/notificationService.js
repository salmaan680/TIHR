const Notification = require('../models/Notification');
const PgUser = require('../models/PgUser');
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
  const userIds = [];

  // 1. Try PostgreSQL lookup
  try {
    const { Op } = require('sequelize');
    const pgUsers = await PgUser.findAll({
      where: {
        role: { [Op.in]: roles },
        isActive: true,
      },
      attributes: ['id'],
    });
    if (pgUsers && pgUsers.length) {
      pgUsers.forEach((u) => {
        if (u.id) userIds.push(String(u.id));
      });
    }
  } catch (error) {
    console.warn('PostgreSQL notifyRoles lookup failed:', error.message);
  }

  // 2. Fallback/Query MongoDB User model lookup
  try {
    const mongoUsers = await User.find({
      role: { $in: roles },
      isActive: true,
    }).select('_id');
    if (mongoUsers && mongoUsers.length) {
      mongoUsers.forEach((u) => {
        if (u._id) userIds.push(String(u._id));
      });
    }
  } catch (error) {
    console.error('MongoDB notifyRoles lookup failed:', error.message);
  }

  const uniqueUserIds = [...new Set(userIds)];

  if (!uniqueUserIds.length) {
    return [];
  }

  return notifyUsers({
    userIds: uniqueUserIds,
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
