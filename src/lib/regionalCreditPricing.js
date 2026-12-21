export const regionalCreditPreviewVersion = 'regional-credit-preview-v1';

export const pricingMarkets = {
  india: { label: 'India', currency: 'INR', locale: 'en-IN' },
  international: { label: 'International', currency: 'USD', locale: 'en-US' },
};

const includedChannels = ['widget', 'whatsapp', 'instagram'];
const validVersion = value => typeof value === 'string' && /^[a-z0-9-]{1,80}$/.test(value);
const positiveAmount = value => Number.isSafeInteger(value) && value > 0;

export function readRegionalCreditPreview(data) {
  const { offers, trial } = data || {};
  if (data?.preview !== regionalCreditPreviewVersion || data.checkoutAvailable !== false ||
    !Array.isArray(offers) || offers.length !== 2 || trial?.requiresAutopay !== true ||
    trial.accessHours !== 72 || trial.authorizationWindowHours !== 6 || trial.firstChargeAfterSetupHours !== 78) {
    return null;
  }

  const orderedOffers = Object.keys(pricingMarkets).map(market => offers.find(offer => offer?.market === market));
  if (!orderedOffers.every(offer => offer && offer.currency === pricingMarkets[offer.market].currency &&
    validVersion(offer.version) && offer.interval === 'month' && positiveAmount(offer.amountMinor) &&
    offer.monthlyCredits === 1_000 && Array.isArray(offer.channels) && offer.channels.length === includedChannels.length &&
    includedChannels.every(channel => offer.channels.includes(channel)) && validVersion(offer.recharge?.version) &&
    offer.recharge.priceQuantity === 1_000 && positiveAmount(offer.recharge.amountMinor))) {
    return null;
  }
  return { offers: orderedOffers, trial };
}

export function formatRegionalPrice(amountMinor, market) {
  const { currency, locale } = pricingMarkets[market];
  return new Intl.NumberFormat(locale, {
    style: 'currency', currency, minimumFractionDigits: amountMinor % 100 === 0 ? 0 : 2,
  }).format(amountMinor / 100);
}
