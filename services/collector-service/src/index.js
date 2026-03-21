const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const collectorRoutes = require('./routes/collectorRoutes');

const app = express();
const PORT = process.env.PORT || 3004;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/collector', collectorRoutes);

// Database Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://mongodb:27017/collector_db')
  .then(() => console.log('Collector Service: Connected to MongoDB'))
  .catch(err => console.error('Collector Service: MongoDB connection error', err));

app.listen(PORT, () => {
  console.log(`Collector Service running on port ${PORT}`);
});
