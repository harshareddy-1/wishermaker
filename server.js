require('dotenv').config();
const express = require('express');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const path = require('path');

const KEY_ID = process.env.RZP_KEY_ID;
const KEY_SECRET = process.env.RZP_KEY_SECRET;
const PORT = process.env.PORT || 3000;

if (!KEY_ID || !KEY_SECRET) {
  console.error('Missing RZP_KEY_ID or RZP_KEY_SECRET. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const rzp = new Razorpay({ key_id: KEY_ID, key_secret: KEY_SECRET });

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Prices are decided on the server (in paise), so users cannot change them.
const PRICES = { standard: 100, deluxe: 200 };

// 1) Create a Razorpay order
app.post('/create-order', async (req, res) => {
  try {
    const tier = req.body && req.body.tier;
    const amount = PRICES[tier];
    if (!amount) return res.status(400).json({ error: 'Invalid tier' });

    const order = await rzp.orders.create({
      amount,
      currency: 'INR',
      receipt: 'card_' + Date.now(),
      notes: { tier }
    });

    res.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      tier,
      keyId: KEY_ID // public key, safe to send to the browser
    });
  } catch (err) {
    console.error('create-order error:', err);
    res.status(500).json({ error: 'Could not create order' });
  }
});

// 2) Verify the payment signature
app.post('/verify-payment', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false });
    }

    const expected = crypto
      .createHmac('sha256', KEY_SECRET)
      .update(razorpay_order_id + '|' + razorpay_payment_id)
      .digest('hex');

    const a = Buffer.from(expected);
    const b = Buffer.from(String(razorpay_signature));
    const valid = a.length === b.length && crypto.timingSafeEqual(a, b);

    if (!valid) return res.json({ success: false });

    // Read the tier back from the order that Razorpay stored
    const order = await rzp.orders.fetch(razorpay_order_id);
    const tier = order.notes && order.notes.tier;

    res.json({ success: true, tier });
  } catch (err) {
    console.error('verify-payment error:', err);
    res.status(500).json({ success: false });
  }
});

app.listen(PORT, () => {
  console.log('Running on http://localhost:' + PORT);
});
