'use strict';

const { verifyPayment } = require('../../payment-service');

function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  };
}

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { success: false, error: 'Method not allowed' });
  }

  let body;
  try {
    const rawBody = event.isBase64Encoded
      ? Buffer.from(event.body || '', 'base64').toString('utf8')
      : event.body;
    body = JSON.parse(rawBody || '{}');
  } catch (error) {
    return jsonResponse(400, { success: false, error: 'Invalid JSON body' });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return jsonResponse(400, { success: false });
  }

  try {
    return jsonResponse(200, await verifyPayment(body));
  } catch (error) {
    console.error('verify-payment error:', error);
    return jsonResponse(500, { success: false });
  }
};
