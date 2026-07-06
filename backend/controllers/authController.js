const jwt = require('jsonwebtoken');
const crypto = require('crypto');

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

// @desc  Register a new user
// @route POST /api/auth/register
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
    email: email.toLowerCase(),
    password,
    phone,
    role,
  });

  if (role === ROLES.INVESTOR) {
    await Investor.create({
      user: user._id,
      organizationName: organizationName || `${name} Holdings`,
      contactPerson: name,
      email: email.toLowerCase(),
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

// @desc  Authenticate user & get token
// @route POST /api/auth/login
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

  if (!user.isActive) {
    const error = new Error('Your account has been deactivated. Please contact support.');
    error.statusCode = 403;
    throw error;
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  res.json({
    token: generateToken(user._id),
    user: sanitizeUser(user),
  });
});

// @desc  Get current logged-in user
// @route GET /api/auth/me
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

// @desc  Forgot password — generate reset token
// @route POST /api/auth/forgotpassword
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    const error = new Error('Please provide an email');
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    const error = new Error('There is no user with that email');
    error.statusCode = 404;
    throw error;
  }

  const resetToken = crypto.randomBytes(20).toString('hex');

  user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes

  await user.save({ validateBeforeSave: false });

  // In production, send token via email. Returning for dev purposes.
  res.status(200).json({
    success: true,
    data: 'Email sent',
    resetToken, // Remove in production!
  });
});

// @desc  Reset password using token
// @route PUT /api/auth/resetpassword/:resettoken
const resetPassword = asyncHandler(async (req, res) => {
  const resetPasswordToken = crypto
    .createHash('sha256')
    .update(req.params.resettoken)
    .digest('hex');

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  }).select('+password');

  if (!user) {
    const error = new Error('Invalid or expired reset token');
    error.statusCode = 400;
    throw error;
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  res.status(200).json({
    success: true,
    token: generateToken(user._id),
  });
});

module.exports = {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
};
