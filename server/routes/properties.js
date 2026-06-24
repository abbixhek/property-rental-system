const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { Property, User, Review } = require('../models');
const { Op } = require('sequelize');
router.get('/', async (req, res) => {
  try {
    const { city, minPrice, maxPrice, propertyType, bedrooms } = req.query;
    const where = { status: 'available' };
    if (city) where.city = { [Op.like]: `%${city}%` };
    if (propertyType) where.propertyType = propertyType;
    if (bedrooms) where.bedrooms = { [Op.gte]: parseInt(bedrooms) };
    if (minPrice) where.price = { ...where.price, [Op.gte]: parseFloat(minPrice) };
    if (maxPrice) where.price = { ...where.price, [Op.lte]: parseFloat(maxPrice) };
    const properties = await Property.findAll({
      where,
      include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']]
    });
    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
router.get('/:id', async (req, res) => {
  try {
    const property = await Property.findByPk(req.params.id, {
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'email', 'phone'] },
        { model: Review, include: [{ model: User, as: 'reviewer', attributes: ['id', 'name'] }] }
      ]
    });
    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }
    res.json(property);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'owner' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only owners can create properties.' });
    }
    const property = await Property.create({
      ...req.body,
      ownerId: req.user.id
    });
    res.status(201).json({ message: 'Property created!', property });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
router.put('/:id', auth, async (req, res) => {
  try {
    const property = await Property.findByPk(req.params.id);
    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }
    if (property.ownerId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only edit your own properties.' });
    }
    await property.update(req.body);
    res.json({ message: 'Property updated!', property });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
router.delete('/:id', auth, async (req, res) => {
  try {
    const property = await Property.findByPk(req.params.id);
    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }
    if (property.ownerId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized.' });
    }
    await property.destroy();
    res.json({ message: 'Property deleted!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
module.exports = router;
