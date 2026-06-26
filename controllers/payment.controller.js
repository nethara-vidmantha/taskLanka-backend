import { validationResult } from 'express-validator';
import Payment from '../models/Payment.js';
import Booking from '../models/Booking.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

const isOwnerOrAdmin = (payment, user) => {
	if (!payment || !user) {
		return false;
	}

	return (
		String(payment.customerId) === String(user._id) ||
		String(payment.workerId) === String(user._id) ||
		user.role === 'admin'
	);
};

export const createPayment = asyncHandler(async (req, res) => {
	const errors = validationResult(req);
	if (!errors.isEmpty()) {
		return sendError(res, 400, 'Validation failed', errors.array());
	}

	const { bookingId, paymentMethod, transactionId, notes } = req.body;

	const booking = await Booking.findById(bookingId);
	if (!booking) {
		return sendError(res, 404, 'Booking not found.');
	}

	if (String(booking.customerId) !== String(req.user._id) && req.user.role !== 'admin') {
		return sendError(res, 403, 'You are not allowed to create a payment for this booking.');
	}

	const existingPayment = await Payment.findOne({ bookingId });
	if (existingPayment) {
		return sendError(res, 400, 'A payment already exists for this booking.');
	}

	const payment = await Payment.create({
		bookingId,
		customerId: booking.customerId,
		workerId: booking.workerId,
		amount: booking.amount,
		paymentMethod,
		transactionId,
		notes,
		status: paymentMethod === 'cash' ? 'pending' : 'paid',
		paidAt: paymentMethod === 'cash' ? null : new Date(),
	});

	return sendSuccess(res, 201, 'Payment created successfully', { payment });
});

export const getMyPayments = asyncHandler(async (req, res) => {
	const payments = await Payment.find({
		$or: [{ customerId: req.user._id }, { workerId: req.user._id }],
	})
		.populate('bookingId', 'serviceName bookingDate bookingTime status amount')
		.sort({ createdAt: -1 });

	return sendSuccess(res, 200, 'Payments fetched successfully', { payments });
});

export const getPaymentById = asyncHandler(async (req, res) => {
	const payment = await Payment.findById(req.params.id)
		.populate('bookingId', 'serviceName bookingDate bookingTime status amount')
		.populate('customerId', 'fullName email phone role')
		.populate('workerId', 'fullName district rating');

	if (!payment) {
		return sendError(res, 404, 'Payment not found.');
	}

	if (!isOwnerOrAdmin(payment, req.user)) {
		return sendError(res, 403, 'You are not allowed to view this payment.');
	}

	return sendSuccess(res, 200, 'Payment fetched successfully', { payment });
});

export const updatePaymentStatus = asyncHandler(async (req, res) => {
	const errors = validationResult(req);
	if (!errors.isEmpty()) {
		return sendError(res, 400, 'Validation failed', errors.array());
	}

	const payment = await Payment.findById(req.params.id);
	if (!payment) {
		return sendError(res, 404, 'Payment not found.');
	}

	const { status, transactionId } = req.body;
	payment.status = status;

	if (transactionId !== undefined) {
		payment.transactionId = transactionId;
	}

	if (status === 'paid' && !payment.paidAt) {
		payment.paidAt = new Date();
	}

	await payment.save();

	return sendSuccess(res, 200, 'Payment status updated successfully', { payment });
});
