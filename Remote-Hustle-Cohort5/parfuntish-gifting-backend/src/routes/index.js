// src/routes/index.js
const express = require('express');
const authRoutes = require('./auth');
const giftingRoutes = require('./gifting');
const paymentRoutes = require('./payments');
const wishlistRoutes = require('./wishlists');

const router = express.Router();

router.use('/gifting', giftingRoutes);
router.use('/payments', paymentRoutes);
router.use('/auth', authRoutes);
router.use('/wishlists', wishlistRoutes);
router.use('/gifts', giftingRoutes);

module.exports = router;