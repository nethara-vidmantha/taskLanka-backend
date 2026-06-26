import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import {
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
    sendNotification,
} from '../controllers/notification.controller.js';

const router = express.Router();

// All routes below require a valid JWT
router.use(protect);

// ── User routes (customer & worker) ─────────────────────────

// GET  /api/notifications              → get my notifications (paginated)
// PUT  /api/notifications/mark-all-read → mark all as read
// DELETE /api/notifications            → clear all my notifications
router.get   ('/',               getNotifications);
router.put   ('/mark-all-read',  markAllAsRead);
router.delete('/',               deleteAllNotifications);

// GET  /api/notifications/:id  → single notification (future use)
// PUT  /api/notifications/:id  → mark one as read
// DELETE /api/notifications/:id → delete one
router.put   ('/:id', markAsRead);
router.delete('/:id', deleteNotification);

// ── Admin only ───────────────────────────────────────────────

// POST /api/notifications/send → admin sends notification to a user
router.post('/send', authorize('admin'), sendNotification);

export default router;