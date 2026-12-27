export const regionalCreditPreviewVersion = 'regional-credit-preview-v1';

export const pricingMarkets = {
  india: {
    label: 'India', currency: 'INR', locale: 'en-IN',
    subscriptionVersion: 'credit-subscription-inr-v2', minimumAccessHours: 66, firstChargeAfterSetupHours: 72,
  },
  international: {
    label: 'International', currency: 'USD', locale: 'en-US',
    subscriptionVersion: 'credit-subscription-usd-v1', minimumAccessHours: 72, firstChargeAfterSetupHours: 78,
  },
};

const includedChannels = ['widget', 'whatsapp', 'instagram'];
const validVersion = value => typeof value === 'string' && /^[a-z0-9-]{1,80}$/.test(value);
const positiveAmount = value => Number.isSafeInteger(value) && value > 0;

export function readRegionalCreditPreview(data) {
  const { offers } = data || {};
  if (data?.preview !== regionalCreditPreviewVersion || data.checkoutAvailable !== false ||
    !Array.isArray(offers) || offers.length !== Object.keys(pricingMarkets).length) {
    return null;
  }

  const orderedOffers = Object.keys(pricingMarkets).map(market => offers.find(offer => offer?.market === market));
  if (!orderedOffers.every(offer => {
    if (!offer) return false;
    const market = pricingMarkets[offer.market];
    const { trial } = offer;
    return offer.currency === market.currency && offer.version === market.subscriptionVersion &&
      offer.interval === 'month' && positiveAmount(offer.amountMinor) && offer.monthlyCredits === 1_000 &&
      Array.isArray(offer.channels) && offer.channels.length === includedChannels.length &&
      includedChannels.every(channel => offer.channels.includes(channel)) && validVersion(offer.recharge?.version) &&
      offer.recharge.priceQuantity === 1_000 && positiveAmount(offer.recharge.amountMinor) &&
      trial?.requiresAutopay === true && trial.authorizationWindowHours === 6 &&
      trial.minimumAccessHours === market.minimumAccessHours && trial.maximumAccessHours === 72 &&
      trial.firstChargeAfterSetupHours === market.firstChargeAfterSetupHours;
  })) {
    return null;
  }
  return { offers: orderedOffers };
}

export function formatRegionalPrice(amountMinor, market) {
  const { currency, locale } = pricingMarkets[market];
  return new Intl.NumberFormat(locale, {
    style: 'currency', currency, minimumFractionDigits: amountMinor % 100 === 0 ? 0 : 2,
  }).format(amountMinor / 100);
}
