import Notification from '../models/Notification.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

// ─────────────────────────────────────────
// @route   GET /api/notifications
// @desc    Get all notifications for logged-in user
// @access  Private
// ─────────────────────────────────────────
export const getNotifications = asyncHandler(async (req, res) => {
  const page  = parseInt(req.query.page)  || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip  = (page - 1) * limit;

  const notifications = await Notification.find({ userId: req.user._id })
    .sort({ createdAt: -1 }) // newest first
    .skip(skip)
    .limit(limit);

  const total   = await Notification.countDocuments({ userId: req.user._id });
  const unread  = await Notification.countDocuments({ userId: req.user._id, isRead: false });

  return sendSuccess(res, 200, 'Notifications fetched successfully', {
    notifications,
    unreadCount: unread,
    pagination: {
      total,
      page,
      pages: Math.ceil(total / limit),
    },
  });
});

// ─────────────────────────────────────────
// @route   PUT /api/notifications/:id
// @desc    Mark a single notification as read
// @access  Private
// ─────────────────────────────────────────
export const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    return sendError(res, 404, 'Notification not found.');
  }

  // Make sure the notification belongs to the logged-in user
  if (notification.userId.toString() !== req.user._id.toString()) {
    return sendError(res, 403, 'Not authorized to update this notification.');
  }

  notification.isRead = true;
  await notification.save();

  return sendSuccess(res, 200, 'Notification marked as read', { notification });
});

// ─────────────────────────────────────────
// @route   PUT /api/notifications/mark-all-read
// @desc    Mark ALL notifications as read for logged-in user
// @access  Private
// ─────────────────────────────────────────
export const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { userId: req.user._id, isRead: false },
    { isRead: true }
  );

  return sendSuccess(res, 200, 'All notifications marked as read');
});

// ─────────────────────────────────────────
// @route   DELETE /api/notifications/:id
// @desc    Delete a single notification
// @access  Private
// ─────────────────────────────────────────
export const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    return sendError(res, 404, 'Notification not found.');
  }

  if (notification.userId.toString() !== req.user._id.toString()) {
    return sendError(res, 403, 'Not authorized to delete this notification.');
  }

  await notification.deleteOne();

  return sendSuccess(res, 200, 'Notification deleted successfully');
});

// ─────────────────────────────────────────
// @route   DELETE /api/notifications
// @desc    Delete ALL notifications for logged-in user
// @access  Private
// ─────────────────────────────────────────
export const deleteAllNotifications = asyncHandler(async (req, res) => {
  await Notification.deleteMany({ userId: req.user._id });

  return sendSuccess(res, 200, 'All notifications cleared');
});

// ─────────────────────────────────────────
// @route   POST /api/notifications/send
// @desc    Admin sends a notification to any user
// @access  Private (admin only)
// ─────────────────────────────────────────
export const sendNotification = asyncHandler(async (req, res) => {
  const { userId, message, type, referenceId, referenceModel } = req.body;

  if (!userId || !message) {
    return sendError(res, 400, 'userId and message are required.');
  }

  const notification = await Notification.create({
    userId,
    message,
    type: type || 'system',
    referenceId: referenceId || null,
    referenceModel: referenceModel || null,
  });

  return sendSuccess(res, 201, 'Notification sent successfully', { notification });
});

// ─────────────────────────────────────────
// Internal helper — used by other controllers
// (e.g. booking controller calls this when a booking is confirmed)
// Usage: await createNotification(userId, 'Your booking is confirmed!', 'booking', bookingId, 'Booking')
// ─────────────────────────────────────────
export const createNotification = async (userId, message, type = 'system', referenceId = null, referenceModel = null) => {
  try {
    await Notification.create({ userId, message, type, referenceId, referenceModel });
  } catch (err) {
    // Non-critical — log but don't crash the main request
    console.error('Failed to create notification:', err.message);
  }
};

