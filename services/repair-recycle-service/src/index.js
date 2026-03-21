const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const repairRecycleRoutes = require('./routes/repairRecycleRoutes');

const app = express();
const PORT = process.env.PORT || 3005;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/repair-recycle', repairRecycleRoutes);

// Database Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://mongodb:27017/repair_recycle_db')
  .then(() => console.log('Repair & Recycle Service: Connected to MongoDB'))
  .catch(err => console.error('Repair & Recycle Service: MongoDB connection error', err));

app.listen(PORT, () => {
  console.log(`Repair & Recycle Service running on port ${PORT}`);
});
