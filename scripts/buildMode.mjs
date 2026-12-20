export function selectBuildMode(env) {
  const testFlag = env.VITE_BILLING_TEST_ENABLED === 'true';
  const isStagingPreview = env.VERCEL_ENV === 'preview' &&
    env.VERCEL_GIT_COMMIT_REF === 'staging';

  if (testFlag && !isStagingPreview) {
    throw new Error('Billing test flag requires the staging Vercel preview branch.');
  }

  return testFlag ? 'billing-test' : isStagingPreview ? 'staging-preview' : 'production';
}

export function isIsolatedSiteMode(mode) {
  return mode === 'billing-test' || mode === 'staging-preview';
}

export function isolatePreviewHtml(html) {
  return html.replace(/<!-- live-integration -->[\s\S]*?<!-- \/live-integration -->/g, '')
    .replace('<meta name="robots" content="index, follow" />', '<meta name="robots" content="noindex, nofollow" />');
}
