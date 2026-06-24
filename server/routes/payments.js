const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { Payment, Booking, Property } = require('../models');
router.get('/', auth, async (req, res) => {
  try {
    const payments = await Payment.findAll({
      where: { tenantId: req.user.id },
      include: [{
        model: Booking,
        include: [{ model: Property, attributes: ['id', 'title', 'address'] }]
      }],
      order: [['createdAt', 'DESC']]
    });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
router.post('/', auth, async (req, res) => {
  try {
    const { bookingId, amount, paymentMethod } = req.body;
    const booking = await Booking.findByPk(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    const payment = await Payment.create({
      bookingId,
      tenantId: req.user.id,
      amount,
      paymentDate: new Date(),
      status: 'completed',
      paymentMethod: paymentMethod || 'stripe',
      stripePaymentId: 'pay_' + Date.now() 
    });
    await booking.update({ status: 'confirmed' });
    res.status(201).json({ message: 'Payment successful!', payment });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
module.exports = router;
