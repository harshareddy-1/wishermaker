require('dotenv').config();
const express = require('express');
const path = require('path');
const { createOrder, isValidTier, verifyPayment } = require('./payment-service');

const PORT = process.env.PORT || 3000;

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/create-order', async (req, res) => {
  const tier = req.body && req.body.tier;
  if (!isValidTier(tier)) return res.status(400).json({ error: 'Invalid tier' });

  try {
    res.json(await createOrder(tier));
  } catch (err) {
    console.error('create-order error:', err);
    res.status(500).json({ error: 'Could not create order' });
  }
});

app.post('/verify-payment', async (req, res) => {
  const payment = req.body || {};
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = payment;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ success: false });
  }

  try {
    res.json(await verifyPayment(payment));
  } catch (err) {
    console.error('verify-payment error:', err);
    res.status(500).json({ success: false });
  }
});

app.listen(PORT, () => {
  console.log('Running on http://localhost:' + PORT);
});
