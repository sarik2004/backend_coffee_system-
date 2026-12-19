const { sequelize, Order, Payment } = require('../models');
const AppError = require('../utils/AppError');
const { generateTransactionId } = require('../utils/generators');

/**
 * Creates a payment for an order. Cash payments are marked Paid immediately.
 * QR/Card payments are mocked here (instantly succeed) but the function is
 * structured so a real payment provider integration can replace the mock
 * step without touching the rest of the flow.
 */
async function createPayment({ orderId, paymentMethod, amount, transactionId }) {
  return sequelize.transaction(async (t) => {
    const order = await Order.findByPk(orderId, { transaction: t, lock: t.LOCK.UPDATE });
    if (!order) throw new AppError('Order not found', 404);

    if (order.paymentStatus === 'Paid') {
      throw new AppError('This order has already been paid', 409);
    }

    const existing = await Payment.findOne({ where: { orderId }, transaction: t });
    if (existing && existing.paymentStatus === 'Paid') {
      throw new AppError('This order has already been paid', 409);
    }

    const paymentAmount = amount !== undefined ? amount : order.totalAmount;

    // --- Mock payment gateway step ---
    // In production, replace this block with a call to a real provider
    // (e.g. Stripe, a local QR payment gateway, etc.) and only mark the
    // payment Paid once the provider confirms success.
    const gatewayResult = await mockGatewayCharge({ paymentMethod, amount: paymentAmount });
    // ----------------------------------

    const paymentData = {
      orderId,
      paymentMethod,
      amount: paymentAmount,
      transactionId: transactionId || generateTransactionId(paymentMethod.toUpperCase()),
      paymentStatus: gatewayResult.success ? 'Paid' : 'Failed',
      paidAt: gatewayResult.success ? new Date() : null,
    };

    let payment;
    if (existing) {
      await existing.update(paymentData, { transaction: t });
      payment = existing;
    } else {
      payment = await Payment.create(paymentData, { transaction: t });
    }

    if (gatewayResult.success) {
      order.paymentStatus = 'Paid';
      await order.save({ transaction: t });
    }

    return payment;
  });
}

async function mockGatewayCharge({ paymentMethod }) {
  // Cash is always confirmed manually by staff at the counter.
  // QR/Card are mocked to always succeed here.
  return { success: true, method: paymentMethod };
}

async function updatePaymentStatus(paymentId, status) {
  return sequelize.transaction(async (t) => {
    const payment = await Payment.findByPk(paymentId, { transaction: t, lock: t.LOCK.UPDATE });
    if (!payment) throw new AppError('Payment not found', 404);

    payment.paymentStatus = status;
    payment.paidAt = status === 'Paid' ? new Date() : payment.paidAt;
    await payment.save({ transaction: t });

    const order = await Order.findByPk(payment.orderId, { transaction: t, lock: t.LOCK.UPDATE });
    if (order) {
      order.paymentStatus = status;
      await order.save({ transaction: t });
    }

    return payment;
  });
}

module.exports = { createPayment, updatePaymentStatus };
