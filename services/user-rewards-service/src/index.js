const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const userRoutes = require('./routes/userRoutes');

const app = express();
const PORT = process.env.PORT || 3003;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/user', userRoutes);

// Database Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://mongodb:27017/user_db')
  .then(() => console.log('User Rewards Service: Connected to MongoDB'))
  .catch(err => console.error('User Rewards Service: MongoDB connection error', err));

app.listen(PORT, () => {
  console.log(`User Rewards Service running on port ${PORT}`);
});
