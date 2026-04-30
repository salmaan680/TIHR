const jwt = require('jsonwebtoken');

const User = require('../models/User');
const Investor = require('../models/Investor');
const asyncHandler = require('../utils/asyncHandler');
const { ROLES, SELF_REGISTRABLE_ROLES } = require('../utils/constants');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

const register = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    phone,
    role = ROLES.INVESTOR,
    organizationName,
    nationality,
    address,
    sector,
    investorType,
  } = req.body;

  if (!name || !email || !password) {
    const error = new Error('Name, email, and password are required');
    error.statusCode = 400;
    throw error;
  }

  if (!SELF_REGISTRABLE_ROLES.includes(role)) {
    const error = new Error('Selected role is not available for self registration');
    error.statusCode = 400;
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
    email,
    password,
    phone,
    role,
  });

  if (role === ROLES.INVESTOR) {
    await Investor.create({
      user: user._id,
      organizationName: organizationName || `${name} Holdings`,
      contactPerson: name,
      email,
      phone: phone || '',
      nationality: nationality || 'Kenyan',
      address: address || '',
      sector: sector || 'Tourism',
      investorType: investorType || 'local',
      status: 'pending',
    });
  }

  res.status(201).json({
    token: generateToken(user._id),
    user: sanitizeUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    const error = new Error('Email and password are required');
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  user.lastLogin = new Date();
  await user.save();

  res.json({
    token: generateToken(user._id),
    user: sanitizeUser(user),
  });
});

const getMe = asyncHandler(async (req, res) => {
  const investorProfile =
    req.user.role === ROLES.INVESTOR
      ? await Investor.findOne({ user: req.user._id }).select('_id organizationName status')
      : null;

  res.json({
    ...sanitizeUser(req.user),
    investorProfile,
  });
});

module.exports = {
  register,
  login,
  getMe,
};
