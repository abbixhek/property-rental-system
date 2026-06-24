const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { Review, User } = require('../models');
router.get('/:propertyId', async (req, res) => {
  try {
    const reviews = await Review.findAll({
      where: { propertyId: req.params.propertyId },
      include: [{ model: User, as: 'reviewer', attributes: ['id', 'name'] }],
      order: [['createdAt', 'DESC']]
    });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
router.post('/', auth, async (req, res) => {
  try {
    const { propertyId, rating, comment } = req.body;
    const existing = await Review.findOne({
      where: { propertyId, tenantId: req.user.id }
    });
    if (existing) {
      return res.status(400).json({ message: 'You already reviewed this property.' });
    }
    const review = await Review.create({
      propertyId,
      tenantId: req.user.id,
      rating,
      comment
    });
    res.status(201).json({ message: 'Review added!', review });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
module.exports = router;
