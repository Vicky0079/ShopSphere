// Express app: middleware chain -> routes -> 404 -> error handler (Lectures 9, 16-18)
const path = require('path');
const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const logger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/error');

const app = express();

app.use(cors({ origin: env.CLIENT_ORIGIN }));
app.use(express.json({ limit: '1mb' }));
app.use(logger);
app.use(express.static(path.join(__dirname, '../public'))); // frontend (Lecture 41)

app.get('/api/health', (req, res) =>
  res.json({ success: true, message: 'ShopSphere API is running', uptime: process.uptime() })
);
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/products', require('./routes/product.routes'));
app.use('/api/cart', require('./routes/cart.routes'));
app.use('/api/orders', require('./routes/order.routes'));
app.use('/api/seller', require('./routes/seller.routes'));
app.use('/api/admin', require('./routes/admin.routes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
