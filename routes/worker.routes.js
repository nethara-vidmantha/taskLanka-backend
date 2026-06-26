import express from "express";

import {
  createWorker,
  getAllWorkers,
  getWorkerById,
  updateWorker,
  deleteWorker,
  changeAvailability,
  getWorkerBookings,
  acceptBooking,
  rejectBooking,
  completeBooking,
  getBookingHistory,
} from "../controllers/worker.controller.js";

import { protect, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();

/* =====================================================
   Worker Profile
===================================================== */

// Create Worker Profile
router.post(
  "/",
  protect,
  authorize("worker"),
  createWorker
);

// Get All Workers
router.get("/", getAllWorkers);

// Get Worker By ID
router.get("/:id", getWorkerById);

// Update Worker Profile
router.put(
  "/:id",
  protect,
  authorize("worker"),
  updateWorker
);

// Delete Worker Profile
router.delete(
  "/:id",
  protect,
  authorize("worker"),
  deleteWorker
);

/* =====================================================
   Availability
===================================================== */

// Change Availability
router.patch(
  "/availability",
  protect,
  authorize("worker"),
  changeAvailability
);

/* =====================================================
   Booking Management
===================================================== */

// View Current Bookings
router.get(
  "/bookings",
  protect,
  authorize("worker"),
  getWorkerBookings
);

// Booking History
router.get(
  "/history",
  protect,
  authorize("worker"),
  getBookingHistory
);

// Accept Booking
router.patch(
  "/bookings/:id/accept",
  protect,
  authorize("worker"),
  acceptBooking
);

// Reject Booking
router.patch(
  "/bookings/:id/reject",
  protect,
  authorize("worker"),
  rejectBooking
);

// Complete Booking
router.patch(
  "/bookings/:id/complete",
  protect,
  authorize("worker"),
  completeBooking
);

export default router;