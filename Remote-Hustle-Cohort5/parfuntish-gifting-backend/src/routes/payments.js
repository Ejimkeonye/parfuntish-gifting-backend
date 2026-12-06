// src/routes/payments.js
const express = require('express');
const paymentController = require('../controllers/paymentController');

const router = express.Router();

router.post('/webhook', paymentController.handlePaystackWebhook);

module.exports = router;