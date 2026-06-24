const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { MaintenanceRequest, Property, User } = require('../models');
router.get('/', auth, async (req, res) => {
  try {
    let where = {};
    if (req.user.role === 'tenant') {
      where.tenantId = req.user.id;
    }
    const requests = await MaintenanceRequest.findAll({
      where,
      include: [
        { model: Property, attributes: ['id', 'title', 'address', 'ownerId'] },
        { model: User, as: 'requester', attributes: ['id', 'name', 'email'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    let result = requests;
    if (req.user.role === 'owner') {
      result = requests.filter(r => r.Property && r.Property.ownerId === req.user.id);
    }
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
router.post('/', auth, async (req, res) => {
  try {
    const { propertyId, title, description, priority } = req.body;
    const request = await MaintenanceRequest.create({
      propertyId,
      tenantId: req.user.id,
      title,
      description,
      priority: priority || 'medium',
      status: 'pending'
    });
    res.status(201).json({ message: 'Maintenance request submitted!', request });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
router.put('/:id', auth, async (req, res) => {
  try {
    const request = await MaintenanceRequest.findByPk(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found.' });
    }
    const { status } = req.body;
    await request.update({ status });
    res.json({ message: `Request marked as ${status}!`, request });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
module.exports = router;
