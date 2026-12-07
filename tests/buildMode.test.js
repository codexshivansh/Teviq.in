import test from 'node:test';
import assert from 'node:assert/strict';
import { selectBuildMode } from '../scripts/buildMode.mjs';

test('billing test mode is restricted to a flagged staging preview', () => {
  assert.equal(selectBuildMode({ VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: 'staging', VITE_BILLING_TEST_ENABLED: 'true' }), 'billing-test');
  assert.equal(selectBuildMode({ VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: 'staging' }), 'production');
  assert.throws(() => selectBuildMode({ VERCEL_ENV: 'production', VERCEL_GIT_COMMIT_REF: 'main', VITE_BILLING_TEST_ENABLED: 'true' }));
  assert.throws(() => selectBuildMode({ VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: 'feature', VITE_BILLING_TEST_ENABLED: 'true' }));
});
