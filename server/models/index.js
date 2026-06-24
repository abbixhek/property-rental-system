const sequelize = require('../config/db');
const User = require('./User');
const Property = require('./Property');
const Booking = require('./Booking');
const Payment = require('./Payment');
const MaintenanceRequest = require('./MaintenanceRequest');
const Review = require('./Review');
User.hasMany(Property, { foreignKey: 'ownerId' });
Property.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });
Property.hasMany(Booking, { foreignKey: 'propertyId' });
Booking.belongsTo(Property, { foreignKey: 'propertyId' });
User.hasMany(Booking, { foreignKey: 'tenantId' });
Booking.belongsTo(User, { foreignKey: 'tenantId', as: 'tenant' });
Booking.hasMany(Payment, { foreignKey: 'bookingId' });
Payment.belongsTo(Booking, { foreignKey: 'bookingId' });
User.hasMany(Payment, { foreignKey: 'tenantId' });
Payment.belongsTo(User, { foreignKey: 'tenantId', as: 'payer' });
Property.hasMany(MaintenanceRequest, { foreignKey: 'propertyId' });
MaintenanceRequest.belongsTo(Property, { foreignKey: 'propertyId' });
User.hasMany(MaintenanceRequest, { foreignKey: 'tenantId' });
MaintenanceRequest.belongsTo(User, { foreignKey: 'tenantId', as: 'requester' });
Property.hasMany(Review, { foreignKey: 'propertyId' });
Review.belongsTo(Property, { foreignKey: 'propertyId' });
User.hasMany(Review, { foreignKey: 'tenantId' });
Review.belongsTo(User, { foreignKey: 'tenantId', as: 'reviewer' });
module.exports = {
  sequelize,
  User,
  Property,
  Booking,
  Payment,
  MaintenanceRequest,
  Review
};
