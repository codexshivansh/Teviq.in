import assert from 'node:assert/strict';
import { test } from 'node:test';
import { estimateWorkspace, formatPrice, workspaceRates } from '../src/data/workspacePricing.js';

test('both currencies match the approved monthly and recharge totals', () => {
  const examples = [
    [1000, 99900, 1999],
    [2000, 119900, 2398],
    [5000, 179900, 3595],
    [10000, 279900, 5590],
  ];

  for (const [credits, inr, usd] of examples) {
    assert.equal(estimateWorkspace(credits, 'INR').totalMinor, inr);
    assert.equal(estimateWorkspace(credits, 'USD').totalMinor, usd);
  }
  assert.equal(formatPrice(workspaceRates.INR.monthlyMinor, 'INR'), '₹999');
  assert.equal(formatPrice(workspaceRates.USD.rechargeMinor, 'USD'), '$3.99');
});

test('fractional credit consumption only rounds the illustrative recharge upward', () => {
  assert.deepEqual(estimateWorkspace(998.5, 'USD'), {
    availableCredits: 1000, rechargeMinor: 0, totalMinor: 1999,
  });
  assert.deepEqual(estimateWorkspace(1000.5, 'USD'), {
    availableCredits: 2000, rechargeMinor: 399, totalMinor: 2398,
  });
  assert.deepEqual(estimateWorkspace(2000.1, 'INR'), {
    availableCredits: 3000, rechargeMinor: 40000, totalMinor: 139900,
  });
});
