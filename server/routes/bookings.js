const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { Booking, Property, User } = require('../models');
const { Op } = require('sequelize');
router.get('/', auth, async (req, res) => {
  try {
    let where = {};
    if (req.user.role === 'tenant') {
      where.tenantId = req.user.id;
    }
    const bookings = await Booking.findAll({
      where,
      include: [
        { model: Property, include: [{ model: User, as: 'owner', attributes: ['id', 'name'] }] },
        { model: User, as: 'tenant', attributes: ['id', 'name', 'email'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    let result = bookings;
    if (req.user.role === 'owner') {
      result = bookings.filter(b => b.Property && b.Property.ownerId === req.user.id);
    }
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
router.post('/', auth, async (req, res) => {
  try {
    const { propertyId, startDate, endDate } = req.body;
    const property = await Property.findByPk(propertyId);
    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }
    const conflict = await Booking.findOne({
      where: {
        propertyId,
        status: { [Op.in]: ['pending', 'confirmed'] },
        startDate: { [Op.lte]: endDate },
        endDate: { [Op.gte]: startDate }
      }
    });
    if (conflict) {
      return res.status(400).json({ message: 'This property is already booked for the selected dates.' });
    }
    const start = new Date(startDate);
    const end = new Date(endDate);
    const months = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24 * 30)));
    const totalAmount = parseFloat(property.price) * months;
    const booking = await Booking.create({
      propertyId,
      tenantId: req.user.id,
      startDate,
      endDate,
      totalAmount,
      status: 'pending'
    });
    res.status(201).json({ message: 'Booking created!', booking });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
router.put('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id, {
      include: [{ model: Property }]
    });
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    const { status } = req.body;
    await booking.update({ status });
    res.json({ message: `Booking ${status}!`, booking });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
module.exports = router;
