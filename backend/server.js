// Lazım olan paketləri import edirik
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Express app yaradırıq
const app = express();

// Middleware-lər (ara proqram təminatı)
app.use(express.json()); // JSON data qəbul etmək üçün
app.use(cors()); // Frontend ilə əlaqə üçün

// MongoDB-yə qoşulmaq
mongoose.connect('mongodb://localhost:27017/auth-app')
.then(() => console.log('✅ MongoDB-yə uğurla qoşuldu'))
.catch(err => {
    console.error('❌ MongoDB qoşulma xətası:', err.message);
    process.exit(1);
});

// Test route (yol)
app.get('/', (req, res) => {
    res.json({ message: 'Server işləyir!' });
});

// Auth route-larını əlavə edirik
app.use('/api/auth', require('./routes/auth'));

// E-commerce route-larını əlavə edirik
app.use('/api/products', require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));

// Server-i başlatmaq
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server ${PORT} portunda işləyir`);
});

module.exports = app;