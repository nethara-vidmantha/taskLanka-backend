import { validationResult } from 'express-validator';
import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

// ─────────────────────────────────────────
// @route   POST /api/auth/register
// @desc    Register a new user (customer or worker)
// @access  Public
// ─────────────────────────────────────────
const register = asyncHandler(async (req, res) => {
  // Check validation errors from express-validator
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 400, 'Validation failed', errors.array());
  }

  const { fullName, email, password, phone, role, district, language } = req.body;

  // Check if email already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return sendError(res, 400, 'An account with this email already exists.');
  }

  // Create user (password is hashed automatically in User model pre-save hook)
  const user = await User.create({
    fullName,
    email,
    password,
    phone,
    role: role || 'customer',
    district: district || '',
    language: language || 'english',
  });

  const token = generateToken(user._id, user.role);

  return sendSuccess(res, 201, 'Account created successfully', {
    token,
    user: user.toSafeObject(),
  });
});

// ─────────────────────────────────────────
// @route   POST /api/auth/login
// @desc    Login with email and password
// @access  Public
// ─────────────────────────────────────────
const login = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 400, 'Validation failed', errors.array());
  }

  const { email, password } = req.body;

  // Find user and explicitly select password (it's excluded by default)
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    return sendError(res, 401, 'Invalid email or password.');
  }

  // Check if account is active
  if (!user.isActive) {
    return sendError(res, 403, 'Your account has been deactivated. Please contact support.');
  }

  // Compare password
  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    return sendError(res, 401, 'Invalid email or password.');
  }

  const token = generateToken(user._id, user.role);

  return sendSuccess(res, 200, 'Login successful', {
    token,
    user: user.toSafeObject(),
  });
});

// ─────────────────────────────────────────
// @route   GET /api/auth/profile
// @desc    Get logged-in user's profile
// @access  Private (requires JWT)
// ─────────────────────────────────────────
const getProfile = asyncHandler(async (req, res) => {
  // req.user is set by auth.middleware.js
  const user = await User.findById(req.user._id);
  if (!user) {
    return sendError(res, 404, 'User not found.');
  }

  return sendSuccess(res, 200, 'Profile fetched successfully', {
    user: user.toSafeObject(),
  });
});

// ─────────────────────────────────────────
// @route   PUT /api/auth/profile
// @desc    Update logged-in user's profile
// @access  Private (requires JWT)
// ─────────────────────────────────────────
const updateProfile = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 400, 'Validation failed', errors.array());
  }

  // Only allow safe fields to be updated
  const allowedFields = ['fullName', 'phone', 'district', 'language', 'profilePhoto', 'location'];
  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  const user = await User.findByIdAndUpdate(
    req.user._id,
    updates,
    { new: true, runValidators: true }
  );

  return sendSuccess(res, 200, 'Profile updated successfully', {
    user: user.toSafeObject(),
  });
});

// ─────────────────────────────────────────
// @route   POST /api/auth/logout
// @desc    Logout (client should delete token)
// @access  Private
// ─────────────────────────────────────────
const logout = asyncHandler(async (req, res) => {
  // JWT is stateless — logout is handled on the client by deleting the token.
  // In future, you can implement a token blacklist here.
  return sendSuccess(res, 200, 'Logged out successfully. Please delete your token on the client.');
});

module.exports = { register, login, getProfile, updateProfile, logout };