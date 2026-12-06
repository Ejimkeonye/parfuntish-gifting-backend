const crypto = require('crypto');
const env = require('../config/env');
const { confirmContributionPayment } = require('../services/paymentHook');

const HEX_SHA512_REGEX = /^[0-9a-f]{128}$/i;

function handlePaystackWebhook(req, res, next) {
  try {
    const rawSignature = req.headers['x-paystack-signature'];
    const rawBody = req.rawBody;
    const secretKey = env.paystackSecretKey || process.env.PAYSTACK_SECRET_KEY || '';

    if (
      typeof rawSignature !== 'string' ||
      !HEX_SHA512_REGEX.test(rawSignature.trim()) ||
      !rawBody ||
      !secretKey
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or missing webhook signature',
      });
    }

    const normalizedSignature = rawSignature.trim().toLowerCase();
    const expectedHash = crypto
      .createHmac('sha512', secretKey)
      .update(rawBody)
      .digest('hex');

    const sigBuf = Buffer.from(normalizedSignature, 'utf8');
    const hashBuf = Buffer.from(expectedHash, 'utf8');

    if (sigBuf.length !== hashBuf.length || !crypto.timingSafeEqual(sigBuf, hashBuf)) {
      return res.status(401).json({
        success: false,
        message: 'Webhook signature verification failed',
      });
    }

    const event = JSON.parse(rawBody.toString('utf8'));

    if (event.event === 'charge.success' && event.data?.reference) {
      confirmContributionPayment(event.data.reference);
    }

    return res.status(200).json({
      success: true,
      message: 'Webhook received',
      data: {},
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { handlePaystackWebhook };