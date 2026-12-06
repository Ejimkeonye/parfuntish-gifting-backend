const express = require('express');
const authRoutes = require('./auth');
const wishlistRoutes = require('./wishlists');
const giftingRoutes = require('./gifting');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/wishlists', wishlistRoutes);
router.use('/gifts', giftingRoutes);

module.exports = router;