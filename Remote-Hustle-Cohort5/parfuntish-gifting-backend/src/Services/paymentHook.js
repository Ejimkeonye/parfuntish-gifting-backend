const env = require('../config/env');
const storeModule = require('../repositories/store');
const store = storeModule.store || storeModule;

async function initializePayment(contribution) {
  return {
    reference: contribution.paymentReference,
    amount: contribution.amount,
    status: 'PENDING_PAYMENT',
  };
}

function confirmContributionPayment(paymentReference, paystackData = null) {
  const list = store.contributions || [];
  const contribution = list.find((c) => c.paymentReference === paymentReference);

  if (!contribution) {
    return null;
  }

  if (contribution.status !== 'PAID') {
    contribution.status = 'PAID';
    contribution.paidAt = contribution.paidAt || new Date().toISOString();
    if (paystackData) {
      contribution.paystackReference = paystackData.reference || paymentReference;
    }
  }

  return contribution;
}

async function verifyAndConfirmPaystackPayment(paymentReference) {
  if (!env.paystackSecretKey) {
    const err = new Error('PAYSTACK_SECRET_KEY is not configured');
    err.statusCode = 500;
    throw err;
  }

  const list = store.contributions || [];
  const existingContribution =
    list.find((c) => c.paymentReference === paymentReference) || null;

  if (!existingContribution) {
    const err = new Error('Contribution not found');
    err.statusCode = 404;
    throw err;
  }

  const response = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(paymentReference)}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${env.paystackSecretKey}`,
      },
    }
  );

  const payload = await response.json();
  const paystackData = payload.data || null;
  const paidOnPaystack = Boolean(
    response.ok && payload.status && paystackData?.status === 'success'
  );
  const alreadyPaidLocally = existingContribution.status === 'PAID';

  if (paidOnPaystack || alreadyPaidLocally) {
    const contribution = alreadyPaidLocally
      ? existingContribution
      : confirmContributionPayment(paymentReference, paystackData);

    return { paid: true, contribution, paystackData };
  }

  return { paid: false, contribution: existingContribution, paystackData };
}

module.exports = {
  initializePayment,
  confirmContributionPayment,
  verifyAndConfirmPaystackPayment,
};
