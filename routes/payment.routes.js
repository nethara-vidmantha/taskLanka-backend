import express from 'express';
import { body } from 'express-validator';
import { protect, authorize } from '../middleware/auth.middleware.js';
import {
	createPayment,
	getMyPayments,
	getPaymentById,
	updatePaymentStatus,
} from '../controllers/payment.controller.js';

const router = express.Router();

const createPaymentValidation = [
	body('bookingId')
		.notEmpty().withMessage('Booking ID is required')
		.isMongoId().withMessage('Invalid booking ID'),

	body('paymentMethod')
		.notEmpty().withMessage('Payment method is required')
		.isIn(['cash', 'card', 'bank_transfer', 'mobile_banking', 'wallet'])
		.withMessage('Invalid payment method'),

	body('transactionId')
		.optional()
		.trim()
		.isLength({ min: 2, max: 100 }).withMessage('Transaction ID must be between 2 and 100 characters'),

	body('notes')
		.optional()
		.trim()
		.isLength({ max: 500 }).withMessage('Notes cannot exceed 500 characters'),
];

const updatePaymentStatusValidation = [
	body('status')
		.notEmpty().withMessage('Status is required')
		.isIn(['pending', 'paid', 'failed', 'refunded', 'cancelled'])
		.withMessage('Invalid payment status'),

	body('transactionId')
		.optional()
		.trim()
		.isLength({ min: 2, max: 100 }).withMessage('Transaction ID must be between 2 and 100 characters'),
];

router.post('/', protect, createPaymentValidation, createPayment);
router.get('/mine', protect, getMyPayments);
router.get('/:id', protect, getPaymentById);
router.patch('/:id/status', protect, authorize('admin'), updatePaymentStatusValidation, updatePaymentStatus);

export default router;
