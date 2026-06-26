import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
	{
		bookingId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Booking',
			required: true,
			index: true,
		},

		customerId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'User',
			required: true,
			index: true,
		},

		workerId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Worker',
			required: true,
			index: true,
		},

		amount: {
			type: Number,
			required: true,
			min: 0,
		},

		currency: {
			type: String,
			default: 'LKR',
			uppercase: true,
			trim: true,
		},

		paymentMethod: {
			type: String,
			enum: ['cash', 'card', 'bank_transfer', 'mobile_banking', 'wallet'],
			required: true,
		},

		status: {
			type: String,
			enum: ['pending', 'paid', 'failed', 'refunded', 'cancelled'],
			default: 'pending',
			index: true,
		},

		transactionId: {
			type: String,
			trim: true,
			default: '',
			sparse: true,
		},

		paidAt: {
			type: Date,
		},

		notes: {
			type: String,
			trim: true,
			maxlength: 500,
			default: '',
		},
	},
	{
		timestamps: true,
	}
);

paymentSchema.index({ bookingId: 1, transactionId: 1 }, { unique: true, sparse: true });

export default mongoose.model('Payment', paymentSchema);
