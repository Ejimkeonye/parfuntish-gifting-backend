const giftingService = require('../services/giftingService');
const { verifyAndConfirmPaystackPayment } = require('../services/paymentHook');

function campaigns(req, res, next) {
  try {
    const data = giftingService.listCampaigns(req.query.pillar);
    res.status(200).json({ success: true, message: 'Campaigns fetched', data: { campaigns: data } });
  } catch (err) {
    next(err);
  }
}

async function contribute(req, res, next) {
  try {
    const data = await giftingService.createContribution(req.body);
    res.status(201).json({ success: true, message: 'Contribution initialized', data });
  } catch (err) {
    next(err);
  }
}

function statusByReference(req, res, next) {
  try {
    const contribution = giftingService.getContributionByReference(req.params.reference);
    res.status(200).json({ success: true, message: 'Contribution status fetched', data: { contribution } });
  } catch (err) {
    next(err);
  }
}

async function verifyContribution(req, res, next) {
  try {
    const result = await verifyAndConfirmPaystackPayment(req.params.reference);
    res.status(200).json({
      success: true,
      message: result.paid ? 'Payment verified and confirmed' : 'Payment still pending',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { campaigns, contribute, statusByReference, verifyContribution };