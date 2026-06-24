const express = require('express'); 
const cors = require('cors');
require('dotenv').config();
const { sequelize } = require('./models');
const authRoutes = require('./routes/auth');
const propertyRoutes = require('./routes/properties');
const bookingRoutes = require('./routes/bookings');
const paymentRoutes = require('./routes/payments');
const maintenanceRoutes = require('./routes/maintenance');
const reviewRoutes = require('./routes/reviews');
const app = express();
app.use(cors());                    
app.use(express.json());            
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/reviews', reviewRoutes);
app.get('/', (req, res) => {
  res.json({ message: 'Rental Management System API is running!' });
});
const PORT = process.env.PORT || 5000;
sequelize.sync({ alter: true })  
  .then(() => {
    console.log('✅ Database connected and tables synced!');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Database connection failed:', err.message);
  });
