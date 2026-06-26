import Worker from "../models/Worker.js";
import Booking from "../models/Booking.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess, sendError } from "../utils/apiResponse.js";

/* =====================================================
   Create Worker Profile
   POST /api/workers
===================================================== */

export const createWorker = asyncHandler(async (req, res) => {
  const {
    category,
    experience,
    description,
    district,
    hourlyRate,
    workingHours,
    certificates,
  } = req.body;

  // Check user exists
  const user = await User.findById(req.user._id);

  if (!user) {
    return sendError(res, 404, "User not found");
  }

  // Check already created
  const existingWorker = await Worker.findOne({
    userId: req.user._id,
  });

  if (existingWorker) {
    return sendError(res, 400, "Worker profile already exists");
  }

  const worker = await Worker.create({
    userId: req.user._id,
    category,
    experience,
    description,
    district,
    hourlyRate,
    workingHours,
    certificates,
  });

  sendSuccess(res, 201, "Worker profile created successfully", worker);
});

/* =====================================================
   Get All Workers
   GET /api/workers
===================================================== */

export const getAllWorkers = asyncHandler(async (req, res) => {
  const workers = await Worker.find()
    .populate(
      "userId",
      "fullName email phone profilePhoto location"
    )
    .sort({ createdAt: -1 });

  sendSuccess(res, 200, "Workers fetched successfully", workers);
});

/* =====================================================
   Get Worker By ID
   GET /api/workers/:id
===================================================== */

export const getWorkerById = asyncHandler(async (req, res) => {
  const worker = await Worker.findById(req.params.id).populate(
    "userId",
    "fullName email phone profilePhoto location"
  );

  if (!worker) {
    return sendError(res, 404, "Worker not found");
  }

  sendSuccess(res, 200, "Worker found", worker);
});

/* =====================================================
   Update Worker Profile
   PUT /api/workers/:id
===================================================== */

export const updateWorker = asyncHandler(async (req, res) => {
  const worker = await Worker.findById(req.params.id);

  if (!worker) {
    return sendError(res, 404, "Worker not found");
  }

  // Only owner can update
  if (worker.userId.toString() !== req.user._id.toString()) {
    return sendError(
      res,
      403,
      "Not authorized to update this profile"
    );
  }

  worker.category =
    req.body.category ?? worker.category;

  worker.experience =
    req.body.experience ?? worker.experience;

  worker.description =
    req.body.description ?? worker.description;

  worker.district =
    req.body.district ?? worker.district;

  worker.hourlyRate =
    req.body.hourlyRate ?? worker.hourlyRate;

  worker.availability =
    req.body.availability ?? worker.availability;

  worker.workingHours =
    req.body.workingHours ?? worker.workingHours;

  worker.certificates =
    req.body.certificates ?? worker.certificates;

  const updatedWorker = await worker.save();

  sendSuccess(
    res,
    200,
    "Worker updated successfully",
    updatedWorker
  );
});

/* =====================================================
   Delete Worker
   DELETE /api/workers/:id
===================================================== */

export const deleteWorker = asyncHandler(async (req, res) => {
  const worker = await Worker.findById(req.params.id);

  if (!worker) {
    return sendError(res, 404, "Worker not found");
  }

  if (worker.userId.toString() !== req.user._id.toString()) {
    return sendError(
      res,
      403,
      "Not authorized to delete this profile"
    );
  }

  await worker.deleteOne();

  sendSuccess(res, 200, "Worker deleted successfully");
});

/* =====================================================
   Change Availability
   PATCH /api/workers/availability
===================================================== */

export const changeAvailability = asyncHandler(async (req, res) => {
  const { availability } = req.body;

  const worker = await Worker.findOne({
    userId: req.user._id,
  });

  if (!worker) {
    return sendError(res, 404, "Worker not found");
  }

  worker.availability = availability;

  await worker.save();

  sendSuccess(
    res,
    200,
    "Availability updated successfully",
    worker
  );
});
/* =====================================================
   Get Worker Bookings
   GET /api/workers/bookings
===================================================== */

export const getWorkerBookings = asyncHandler(async (req, res) => {
  const worker = await Worker.findOne({
    userId: req.user._id,
  });

  if (!worker) {
    return sendError(res, 404, "Worker profile not found");
  }

  const bookings = await Booking.find({
    workerId: worker._id,
  })
    .populate(
      "customerId",
      "fullName email phone profilePhoto"
    )
    .sort({ bookingDate: 1 });

  sendSuccess(
    res,
    200,
    "Bookings fetched successfully",
    bookings
  );
});

/* =====================================================
   Accept Booking
   PATCH /api/workers/bookings/:id/accept
===================================================== */

export const acceptBooking = asyncHandler(async (req, res) => {
  const worker = await Worker.findOne({
    userId: req.user._id,
  });

  if (!worker) {
    return sendError(res, 404, "Worker profile not found");
  }

  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    return sendError(res, 404, "Booking not found");
  }

  if (booking.workerId.toString() !== worker._id.toString()) {
    return sendError(
      res,
      403,
      "You are not authorized for this booking"
    );
  }

  if (booking.status !== "Pending") {
    return sendError(
      res,
      400,
      "Only pending bookings can be accepted"
    );
  }

  booking.status = "Accepted";

  await booking.save();

  sendSuccess(
    res,
    200,
    "Booking accepted successfully",
    booking
  );
});

/* =====================================================
   Reject Booking
   PATCH /api/workers/bookings/:id/reject
===================================================== */

export const rejectBooking = asyncHandler(async (req, res) => {
  const worker = await Worker.findOne({
    userId: req.user._id,
  });

  if (!worker) {
    return sendError(res, 404, "Worker profile not found");
  }

  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    return sendError(res, 404, "Booking not found");
  }

  if (booking.workerId.toString() !== worker._id.toString()) {
    return sendError(
      res,
      403,
      "You are not authorized for this booking"
    );
  }

  if (booking.status !== "Pending") {
    return sendError(
      res,
      400,
      "Only pending bookings can be rejected"
    );
  }

  booking.status = "Rejected";

  await booking.save();

  sendSuccess(
    res,
    200,
    "Booking rejected successfully",
    booking
  );
});

/* =====================================================
   Complete Booking
   PATCH /api/workers/bookings/:id/complete
===================================================== */

export const completeBooking = asyncHandler(async (req, res) => {
  const worker = await Worker.findOne({
    userId: req.user._id,
  });

  if (!worker) {
    return sendError(res, 404, "Worker profile not found");
  }

  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    return sendError(res, 404, "Booking not found");
  }

  if (booking.workerId.toString() !== worker._id.toString()) {
    return sendError(
      res,
      403,
      "You are not authorized for this booking"
    );
  }

  if (booking.status !== "Accepted") {
    return sendError(
      res,
      400,
      "Only accepted bookings can be completed"
    );
  }

  booking.status = "Completed";

  await booking.save();

  sendSuccess(
    res,
    200,
    "Booking completed successfully",
    booking
  );
});

/* =====================================================
   Booking History
   GET /api/workers/history
===================================================== */

export const getBookingHistory = asyncHandler(async (req, res) => {
  const worker = await Worker.findOne({
    userId: req.user._id,
  });

  if (!worker) {
    return sendError(res, 404, "Worker profile not found");
  }

  const history = await Booking.find({
    workerId: worker._id,
    status: {
      $in: ["Completed", "Rejected", "Cancelled"],
    },
  })
    .populate(
      "customerId",
      "fullName email phone profilePhoto"
    )
    .sort({ updatedAt: -1 });

  sendSuccess(
    res,
    200,
    "Booking history fetched successfully",
    history
  );
});