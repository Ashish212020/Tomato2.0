const express = require('express');
const router = express.Router();
const Stripe = require('stripe');
const { protect } = require('../middlewares/authMiddleware');

router.post('/create-payment-intent', protect, async (req, res) => {
  try {
    const { amount } = req.body; 
    
    // amount in cents (e.g. 1000 = $10.00)
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // convert to smallest currency unit
      currency: 'usd',
      automatic_payment_methods: {
        enabled: true,
      },
    });

    res.send({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
