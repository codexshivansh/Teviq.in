import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isIsolatedSiteMode, isolatePreviewHtml, selectBuildMode } from '../scripts/buildMode.mjs';

test('billing test mode is restricted to a flagged staging preview', () => {
  assert.equal(selectBuildMode({ VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: 'staging', VITE_BILLING_TEST_ENABLED: 'true' }), 'billing-test');
  assert.equal(selectBuildMode({ VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: 'staging' }), 'staging-preview');
  assert.throws(() => selectBuildMode({ VERCEL_ENV: 'production', VERCEL_GIT_COMMIT_REF: 'main', VITE_BILLING_TEST_ENABLED: 'true' }));
  assert.throws(() => selectBuildMode({ VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: 'feature', VITE_BILLING_TEST_ENABLED: 'true' }));
});


test('both staging bundles remove live integrations and disable search indexing', () => {
  const source = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const preview = isolatePreviewHtml(source);
  assert.equal(isIsolatedSiteMode('staging-preview'), true);
  assert.equal(isIsolatedSiteMode('billing-test'), true);
  assert.equal(isIsolatedSiteMode('production'), false);
  for (const hostname of ['teviq-support-ai-backend.onrender.com', 'www.googletagmanager.com', 'teviq-support-ai-widget.vercel.app']) {
    assert.ok(source.includes(hostname));
    assert.ok(!preview.includes(hostname));
  }
  assert.doesNotMatch(preview, /widget-v1\.4\.0/);
  assert.match(preview, /content="noindex, nofollow"/);
  assert.match(preview, /src="\/src\/main\.jsx"/);
});
