'use strict';

const crypto = require('crypto');
const Razorpay = require('razorpay');

const PRICES = Object.freeze({ standard: 500, deluxe: 1000 });

function isValidTier(tier) {
  return typeof tier === 'string' && Object.prototype.hasOwnProperty.call(PRICES, tier);
}

function createRazorpayClient() {
  const keyId = process.env.RZP_KEY_ID || process.env.key_id;
  const keySecret = process.env.RZP_KEY_SECRET || process.env.key_secret;
  if (!keyId || !keySecret) {
    throw new Error(
      'Missing Razorpay credentials. Set RZP_KEY_ID and RZP_KEY_SECRET (or key_id and key_secret).'
    );
  }

  return {
    keyId,
    keySecret,
    client: new Razorpay({ key_id: keyId, key_secret: keySecret })
  };
}

async function createOrder(tier) {
  if (!isValidTier(tier)) {
    throw new Error('Invalid poster tier.');
  }

  const { client, keyId } = createRazorpayClient();
  const order = await client.orders.create({
    amount: PRICES[tier],
    currency: 'INR',
    receipt: 'poster_' + Date.now(),
    notes: { tier }
  });

  return {
    id: order.id,
    amount: order.amount,
    currency: order.currency,
    tier,
    keyId
  };
}

async function verifyPayment(payment) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = payment;
  const { client, keySecret } = createRazorpayClient();
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(razorpay_order_id + '|' + razorpay_payment_id)
    .digest('hex');
  const expectedBytes = Buffer.from(expected);
  const actualBytes = Buffer.from(String(razorpay_signature));
  const signatureValid = expectedBytes.length === actualBytes.length &&
    crypto.timingSafeEqual(expectedBytes, actualBytes);

  if (!signatureValid) return { success: false };

  const order = await client.orders.fetch(razorpay_order_id);
  return { success: true, tier: order.notes && order.notes.tier };
}

module.exports = { createOrder, isValidTier, verifyPayment };
