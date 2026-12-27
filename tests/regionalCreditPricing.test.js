import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatRegionalPrice, readRegionalCreditPreview, regionalCreditPreviewVersion } from '../src/lib/regionalCreditPricing.js';

function preview({ amountMinor = 20000, version = 'credit-recharge-inr-v2' } = {}) {
  const common = { name: 'Teviq', interval: 'month', monthlyCredits: 1_000, channels: ['widget', 'whatsapp', 'instagram'] };
  const trial = { requiresAutopay: true, maximumAccessHours: 72, authorizationWindowHours: 6 };
  return {
    preview: regionalCreditPreviewVersion,
    checkoutAvailable: false,
    offers: [
      { ...common, market: 'international', version: 'credit-subscription-usd-v1', amountMinor: 1999, currency: 'USD',
        recharge: { version: 'credit-recharge-usd-v1', priceQuantity: 1_000, amountMinor: 399 },
        trial: { ...trial, minimumAccessHours: 72, firstChargeAfterSetupHours: 78 } },
      { ...common, market: 'india', version: 'credit-subscription-inr-v2', amountMinor: 99900, currency: 'INR',
        recharge: { version, priceQuantity: 1_000, amountMinor },
        trial: { ...trial, minimumAccessHours: 66, firstChargeAfterSetupHours: 72 } },
    ],
  };
}

test('prices use the authoritative market amounts and locale regardless of response order', () => {
  for (const [amountMinor, version, formatted] of [
    [20000, 'credit-recharge-inr-v2', '₹200'],
    [19900, 'credit-recharge-inr-v3', '₹199'],
  ]) {
    const { offers } = readRegionalCreditPreview(preview({ amountMinor, version }));
    assert.deepEqual(offers.map(({ amountMinor, market, recharge, trial }) => [
      market, formatRegionalPrice(amountMinor, market), formatRegionalPrice(recharge.amountMinor, market),
      trial.minimumAccessHours, trial.maximumAccessHours, trial.firstChargeAfterSetupHours,
    ]), [['india', '₹999', formatted, 66, 72, 72], ['international', '$19.99', '$3.99', 72, 72, 78]]);
  }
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
    data => { data.offers[0].version = 'credit-subscription-inr-v2'; },
    data => { data.offers[0].monthlyCredits = 100; },
    data => { data.offers[0].channels = ['widget', 'whatsapp', 'whatsapp']; },
    data => { data.offers[0].recharge.priceQuantity = 500; },
    data => { data.offers[0].recharge.amountMinor = 0; },
    data => { delete data.offers[0].trial; },
    data => { data.offers[0].trial.maximumAccessHours = 70; },
    data => { data.offers[0].trial.requiresAutopay = false; },
    data => { data.offers[0].trial.authorizationWindowHours = 5; },
    data => { data.offers[1].trial.minimumAccessHours = 72; },
    data => { data.offers[1].trial = data.offers[0].trial; },
    data => { data.offers[0].trial.firstChargeAfterSetupHours = 72; },
    data => {
      data.trial = { requiresAutopay: true, accessHours: 72, authorizationWindowHours: 6, firstChargeAfterSetupHours: 78 };
      for (const offer of data.offers) delete offer.trial;
    },
  ]) {
    const data = preview();
    mutate(data);
    assert.equal(readRegionalCreditPreview(data), null);
  }
  assert.equal(readRegionalCreditPreview(null), null);
});
