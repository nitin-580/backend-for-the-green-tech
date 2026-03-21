const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const notificationRoutes = require('./routes/notificationRoutes');

const app = express();
const PORT = process.env.PORT || 3007;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/notifications', notificationRoutes);

app.listen(PORT, () => {
  console.log(`Notification Service running on port ${PORT}`);
});
