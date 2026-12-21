import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatRegionalPrice, readRegionalCreditPreview, regionalCreditPreviewVersion } from '../src/lib/regionalCreditPricing.js';

function preview() {
  const common = { name: 'Teviq', interval: 'month', monthlyCredits: 1_000, channels: ['widget', 'whatsapp', 'instagram'] };
  return {
    preview: regionalCreditPreviewVersion,
    checkoutAvailable: false,
    offers: [
      { ...common, market: 'international', version: 'regional-usd-v1', amountMinor: 1999, currency: 'USD',
        recharge: { version: 'recharge-usd-v1', priceQuantity: 1_000, amountMinor: 399 } },
      { ...common, market: 'india', version: 'regional-inr-v1', amountMinor: 99900, currency: 'INR',
        recharge: { version: 'recharge-inr-v1', priceQuantity: 1_000, amountMinor: 20000 } },
    ],
    trial: { requiresAutopay: true, accessHours: 72, authorizationWindowHours: 6, firstChargeAfterSetupHours: 78 },
  };
}

test('prices use the authoritative market amounts and locale regardless of response order', () => {
  const { offers } = readRegionalCreditPreview(preview());
  assert.deepEqual(offers.map(({ amountMinor, market, recharge }) => [
    market, formatRegionalPrice(amountMinor, market), formatRegionalPrice(recharge.amountMinor, market),
  ]), [['india', '₹999', '₹200'], ['international', '$19.99', '$3.99']]);
  const alternate = preview();
  alternate.offers[0].amountMinor = 1849;
  assert.equal(formatRegionalPrice(readRegionalCreditPreview(alternate).offers[1].amountMinor, 'international'), '$18.49');
});

test('regional preview withholds pricing on incomplete or mismatched market data, trial terms or checkout flags', () => {
  for (const mutate of [
    data => { data.preview = 'credit-subscription-inr-v1'; },
    data => { delete data.checkoutAvailable; },
    data => { data.checkoutAvailable = true; },
    data => { data.offers = data.offers.slice(0, 1); },
    data => { data.offers[0].market = 'india'; },
    data => { data.offers[0].currency = 'INR'; },
    data => { data.offers[0].amountMinor = 19.99; },
    data => { data.offers[0].interval = 'year'; },
    data => { data.offers[0].version = ''; },
    data => { data.offers[0].monthlyCredits = 100; },
    data => { data.offers[0].channels = ['widget', 'whatsapp', 'whatsapp']; },
    data => { data.offers[0].recharge.priceQuantity = 500; },
    data => { data.offers[0].recharge.amountMinor = 0; },
    data => { data.trial.accessHours = 70; },
    data => { data.trial.requiresAutopay = false; },
    data => { data.trial.authorizationWindowHours = 5; },
    data => { data.trial.firstChargeAfterSetupHours = 80; },
  ]) {
    const data = preview();
    mutate(data);
    assert.equal(readRegionalCreditPreview(data), null);
  }
  assert.equal(readRegionalCreditPreview(null), null);
});
