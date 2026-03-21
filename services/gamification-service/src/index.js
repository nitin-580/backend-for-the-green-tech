const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const gamificationRoutes = require('./routes/gamificationRoutes');

const app = express();
const PORT = process.env.PORT || 3006;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/gamification', gamificationRoutes);

// Database Connection (if needed for persistent stats)
mongoose.connect(process.env.MONGO_URI || 'mongodb://mongodb:27017/gamification_db')
  .then(() => console.log('Gamification Service: Connected to MongoDB'))
  .catch(err => console.error('Gamification Service: MongoDB connection error', err));

app.listen(PORT, () => {
  console.log(`Gamification Service running on port ${PORT}`);
});
