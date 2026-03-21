const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const deviceRoutes = require('./routes/deviceRoutes');

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/devices', deviceRoutes);

// Database Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://mongodb:27017/device_db')
  .then(() => console.log('Device Service: Connected to MongoDB'))
  .catch(err => console.error('Device Service: MongoDB connection error', err));

app.listen(PORT, () => {
  console.log(`Device Service running on port ${PORT}`);
});
