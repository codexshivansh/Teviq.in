import { isIsolatedSiteMode } from '../../scripts/buildMode.mjs';

export function isStagingSite() {
  return isIsolatedSiteMode(import.meta.env.MODE);
}

export function billingTestAvailable() {
  return import.meta.env.MODE === 'billing-test' &&
    import.meta.env.VITE_BILLING_TEST_ENABLED === 'true' &&
    typeof window !== 'undefined' &&
    Boolean(import.meta.env.VITE_TEST_SITE_URL) &&
    window.location.origin === new URL(import.meta.env.VITE_TEST_SITE_URL).origin;
}

export function creditPricingPreview() {
  return billingTestAvailable() && import.meta.env.VITE_CREDIT_PRICING_TEST_ENABLED === 'true';
}

export function regionalCreditPricingPreview() {
  return creditPricingPreview() && import.meta.env.VITE_REGIONAL_CREDIT_PRICING_TEST_ENABLED === 'true';
}
