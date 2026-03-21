const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const marketplaceRoutes = require('./routes/marketplaceRoutes');

const app = express();
const PORT = process.env.PORT || 3008;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/marketplace', marketplaceRoutes);

// Database Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://mongodb:27017/marketplace_db')
  .then(() => console.log('Marketplace Service: Connected to MongoDB'))
  .catch(err => console.error('Marketplace Service: MongoDB connection error', err));

app.listen(PORT, () => {
  console.log(`Marketplace Service running on port ${PORT}`);
});
