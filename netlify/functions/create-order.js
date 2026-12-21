'use strict';

const { createOrder, isValidTier } = require('../../payment-service');

function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  };
}

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed' });
  }

  let body;
  try {
    const rawBody = event.isBase64Encoded
      ? Buffer.from(event.body || '', 'base64').toString('utf8')
      : event.body;
    body = JSON.parse(rawBody || '{}');
  } catch (error) {
    return jsonResponse(400, { error: 'Invalid JSON body' });
  }

  if (!body || !isValidTier(body.tier)) {
    return jsonResponse(400, { error: 'Invalid tier' });
  }

  try {
    return jsonResponse(200, await createOrder(body.tier));
  } catch (error) {
    console.error('create-order error:', error);
    return jsonResponse(500, { error: 'Could not create order' });
  }
};
