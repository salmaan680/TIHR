const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { ROLES } = require('../utils/constants');

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  isActive: user.isActive,
  lastLogin: user.lastLogin,
  createdAt: user.createdAt,
});

const getManageableFilter = (actor) => {
  if (actor.role === ROLES.SUPER_ADMIN) return {};
  return { role: { $ne: ROLES.SUPER_ADMIN } };
};

// @desc  List all users (with optional search/role/status filters)
// @route GET /api/users
const listUsers = asyncHandler(async (req, res) => {
  const search = req.query.search?.trim();
  const filter = getManageableFilter(req.user);

  if (req.query.role && req.query.role !== 'all') {
    if (req.user.role !== ROLES.SUPER_ADMIN && req.query.role === ROLES.SUPER_ADMIN) {
      return res.json({ items: [], pagination: { page: 1, limit: 0, total: 0, pages: 1 } });
    }
    filter.role = req.query.role;
  }

  if (req.query.isActive === 'true') filter.isActive = true;
  if (req.query.isActive === 'false') filter.isActive = false;

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const users = await User.find(filter).sort({ createdAt: -1 });

  res.json({
    items: users.map(sanitizeUser),
    pagination: { page: 1, limit: users.length, total: users.length, pages: 1 },
  });
});

// @desc  Get single user by ID
// @route GET /api/users/:id
const getUser = asyncHandler(async (req, res) => {
  const filter = { _id: req.params.id, ...getManageableFilter(req.user) };
  const user = await User.findOne(filter);

  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  res.json(sanitizeUser(user));
});

// @desc  Create a new user (admin only)
// @route POST /api/users
const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, phone, isActive } = req.body;

  if (!name || !email || !password || !role) {
    const error = new Error('Name, email, password, and role are required');
    error.statusCode = 400;
    throw error;
  }

  if (req.user.role !== ROLES.SUPER_ADMIN && role === ROLES.SUPER_ADMIN) {
    const error = new Error('Only super admin can create another super admin');
    error.statusCode = 403;
    throw error;
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    const error = new Error('User already exists with this email');
    error.statusCode = 409;
    throw error;
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role,
    phone,
    isActive: isActive !== undefined ? isActive : true,
    createdBy: String(req.user._id),
  });

  res.status(201).json(sanitizeUser(user));
});

// @desc  Update a user
// @route PUT /api/users/:id
const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('+password');

  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  if (req.user.role !== ROLES.SUPER_ADMIN && user.role === ROLES.SUPER_ADMIN) {
    const error = new Error('You cannot update a super admin account');
    error.statusCode = 403;
    throw error;
  }

  if (req.body.role === ROLES.SUPER_ADMIN && req.user.role !== ROLES.SUPER_ADMIN) {
    const error = new Error('Only super admin can assign the super admin role');
    error.statusCode = 403;
    throw error;
  }

  const updatable = ['name', 'phone', 'role', 'isActive'];
  updatable.forEach((field) => {
    if (req.body[field] !== undefined) user[field] = req.body[field];
  });

  if (req.body.email) user.email = req.body.email.toLowerCase();
  if (req.body.password) user.password = req.body.password;

  await user.save();

  res.json(sanitizeUser(user));
});

// @desc  Delete a user
// @route DELETE /api/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  if (req.user.role !== ROLES.SUPER_ADMIN && user.role === ROLES.SUPER_ADMIN) {
    const error = new Error('You cannot delete a super admin account');
    error.statusCode = 403;
    throw error;
  }

  await user.deleteOne();
  res.json({ message: 'User deleted successfully' });
});

module.exports = {
  listUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
};
