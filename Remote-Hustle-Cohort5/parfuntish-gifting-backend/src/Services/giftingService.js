const crypto = require('crypto');
const store = require('../repositories/store');
const { initializePayment } = require('./paymentHook');

function listCampaigns(pillar) {
  if (!pillar) return store.campaigns;
  const normalized = String(pillar).trim().toUpperCase();
  return store.campaigns.filter((c) => c.pillar === normalized);
}

async function createContribution(payload) {
  const amount = Number(payload.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    const err = new Error('Amount must be a positive number');
    err.statusCode = 400;
    throw err;
  }

  const contribution = {
    id: `cnb_${crypto.randomBytes(6).toString('hex')}`,
    paymentReference: `PRF_${Date.now()}_${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    wishlistId: payload.wishlistId || null,
    itemId: payload.itemId || null,
    campaignId: payload.campaignId || null,
    donorName: String(payload.donorName).trim(),
    donorEmail: String(payload.donorEmail).trim().toLowerCase(),
    amount,
    message: payload.message ? String(payload.message).trim() : '',
    isAnonymous: Boolean(payload.isAnonymous),
    status: 'PENDING_PAYMENT',
    createdAt: new Date().toISOString(),
  };

  store.contributions.push(contribution);
  const payment = await initializePayment(contribution);

  return { contribution, payment };
}

function getContributionByReference(reference) {
  const contribution = store.contributions.find((c) => c.paymentReference === reference);
  if (!contribution) {
    const err = new Error('Contribution reference not found');
    err.statusCode = 404;
    throw err;
  }
  return contribution;
}

module.exports = {
  listCampaigns,
  createContribution,
  getContributionByReference,
};