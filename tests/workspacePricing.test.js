import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatPrice, includedCredits, rechargeCredits, workspaceRates } from '../src/data/workspacePricing.js';

test('the two currencies display the approved monthly and recharge prices', () => {
  assert.equal(includedCredits, 1000);
  assert.equal(rechargeCredits, 1000);

  for (const [currency, monthly, recharge] of [
    ['INR', '₹999', '₹199'],
    ['USD', '$19.99', '$3.99'],
  ]) {
    const { monthlyMinor, rechargeMinor } = workspaceRates[currency];
    assert.equal(formatPrice(monthlyMinor, currency), monthly);
    assert.equal(formatPrice(rechargeMinor, currency), recharge);
  }
});
