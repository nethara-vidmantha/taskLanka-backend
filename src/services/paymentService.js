const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const { PAYMENT_STATUS, PAYMENT_METHODS, BOOKING_STATUS, NOTIFICATION_TYPES } = require('../config/constants');
const { createNotification } = require('./notificationService');

/**
 * Generate a simulated Sri Lankan EMVCo standard LankaQR payload string
 */
const generateLankaQRPayload = (bookingId, amount, merchantName = 'TaskLanka Pay') => {
  const timestamp = Date.now();
  return `00020101021226480010LK.CEFT.QR0112${bookingId}520459995303144540${amount}.005802LK5913${merchantName}6007Colombo6304${timestamp.toString().slice(-4)}`;
};

/**
 * Process/confirm a payment for a booking
 * Supports confirmation by both Customer, Assigned Worker, and Admin
 */
const processPayment = async (userOrId, paymentData) => {
  const { bookingId, method = PAYMENT_METHODS.QR, cardDetails = {} } = paymentData;

  const booking = await Booking.findById(bookingId).populate('workerId');
  if (!booking) {
    throw new Error('Booking not found.');
  }

  const userId = typeof userOrId === 'object' && userOrId._id ? userOrId._id.toString() : userOrId.toString();
  const userRole = typeof userOrId === 'object' ? userOrId.role : null;

  // Authorization check: Customer, Assigned Worker, or Admin
  const isCustomer = booking.customerId.toString() === userId;
  const isWorker =
    (booking.workerId && booking.workerId.userId && booking.workerId.userId.toString() === userId) ||
    (booking.workerId && booking.workerId._id && booking.workerId._id.toString() === userId) ||
    (booking.workerId && booking.workerId.toString() === userId);
  const isAdmin = userRole === 'admin';

  if (!isCustomer && !isWorker && !isAdmin) {
    throw new Error('Unauthorized payment attempt for this booking.');
  }

  if (booking.paymentStatus === PAYMENT_STATUS.COMPLETED) {
    return {
      message: 'This booking has already been paid for.',
      booking
    };
  }

  const totalAmount = booking.amount || (booking.hourlyRate * (booking.hoursWorked || 1)) || 1500;
  const transactionReference = `TXN-LKA-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

  let paymentDetails = {
    note: `Payment for ${booking.serviceType} (${booking.hoursWorked || 1} hrs @ LKR ${booking.hourlyRate || 1500}/hr)`
  };

  if (method === PAYMENT_METHODS.CARD) {
    paymentDetails.cardBrand = cardDetails.brand || 'Visa / Mastercard';
    paymentDetails.cardLast4 = cardDetails.cardNumber ? cardDetails.cardNumber.slice(-4) : '4242';
  } else if (method === PAYMENT_METHODS.QR) {
    paymentDetails.qrReference = generateLankaQRPayload(booking._id, totalAmount);
    paymentDetails.note = 'LANKAQR EMVCo Digital Payment';
  } else {
    paymentDetails.note = 'Cash on Completion (collected in person by service provider)';
  }

  const workerModelId = booking.workerId?._id || booking.workerId;
  const customerId = booking.customerId;

  const payment = await Payment.create({
    bookingId: booking._id,
    customerId,
    workerId: workerModelId,
    amount: totalAmount,
    method,
    status: PAYMENT_STATUS.COMPLETED,
    transactionReference,
    paymentDetails
  });

  // Update Booking status to Completed and paymentStatus to Completed
  booking.paymentStatus = PAYMENT_STATUS.COMPLETED;
  booking.paymentMethod = method;
  booking.status = BOOKING_STATUS.COMPLETED;
  await booking.save();

  // Notify worker about payment
  const workerUserId = booking.workerId?.userId || (isWorker ? userId : null);
  if (workerUserId) {
    await createNotification({
      userId: workerUserId,
      title: 'Payment Received 🎉',
      message: `Payment of LKR ${totalAmount} for ${booking.serviceType} confirmed via ${method}.`,
      type: NOTIFICATION_TYPES.PAYMENT,
      relatedBookingId: booking._id
    });
  }

  // Notify customer
  await createNotification({
    userId: customerId,
    title: 'Payment Receipt 🧾',
    message: `Your payment of LKR ${totalAmount} (${method}) for ${booking.serviceType} was confirmed. Ref: ${transactionReference}`,
    type: NOTIFICATION_TYPES.PAYMENT,
    relatedBookingId: booking._id
  });

  return {
    payment,
    booking
  };
};

/**
 * Get payment receipt / details by booking ID
 */
const getPaymentByBookingId = async (bookingId) => {
  const payment = await Payment.findOne({ bookingId })
    .populate('customerId', 'name email phone')
    .populate({
      path: 'workerId',
      populate: { path: 'userId', select: 'name phone' }
    });

  return payment;
};

module.exports = {
  processPayment,
  getPaymentByBookingId,
  generateLankaQRPayload
};
