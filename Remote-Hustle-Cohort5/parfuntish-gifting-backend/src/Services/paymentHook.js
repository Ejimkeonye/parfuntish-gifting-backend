const store = require('../repositories/store');

let paymentInitiator = async (contribution) => ({
  provider: 'paystack_pending_adapter',
  reference: contribution.paymentReference,
  authorizationUrl: null,
  status: contribution.status,
});

function registerPaymentInitiator(fn) {
  if (typeof fn !== 'function') {
    throw new Error('Payment initiator must be a function');
  }
  paymentInitiator = fn;
}

async function initializePayment(contribution) {
  return paymentInitiator(contribution);
}

function confirmContributionPayment(paymentReference) {
  const contribution = store.contributions.find((c) => c.paymentReference === paymentReference);
  if (!contribution) {
    const err = new Error('Contribution not found');
    err.statusCode = 404;
    throw err;
  }

  if (contribution.status !== 'PAID') {
    contribution.status = 'PAID';
    contribution.paidAt = new Date().toISOString();

    if (contribution.wishlistId) {
      const wishlist = store.wishlists.find((w) => w.id === contribution.wishlistId);
      if (wishlist) {
        wishlist.raisedAmount = (wishlist.raisedAmount || 0) + contribution.amount;
        if (contribution.itemId) {
          const item = wishlist.items.find((i) => i.id === contribution.itemId);
          if (item) {
            item.fundedAmount = (item.fundedAmount || 0) + contribution.amount;
            if (item.targetAmount && item.fundedAmount >= item.targetAmount) {
              item.status = 'FUNDED';
            }
          }
        }
      }
    }

    if (contribution.campaignId) {
      const campaign = store.campaigns.find((cmp) => cmp.id === contribution.campaignId);
      if (campaign) {
        campaign.raisedAmount = (campaign.raisedAmount || 0) + contribution.amount;
      }
    }
  }

  return contribution;
}

module.exports = {
  registerPaymentInitiator,
  initializePayment,
  confirmContributionPayment,
};