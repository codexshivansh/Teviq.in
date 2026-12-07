export function billingTestAvailable() {
  return import.meta.env.MODE !== 'production' &&
    import.meta.env.VITE_BILLING_TEST_ENABLED === 'true' &&
    typeof window !== 'undefined' &&
    Boolean(import.meta.env.VITE_TEST_SITE_URL) &&
    window.location.origin === new URL(import.meta.env.VITE_TEST_SITE_URL).origin;
}
