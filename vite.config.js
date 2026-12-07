import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const productionOrigins = new Set([
  "https://teviq.in",
  "https://www.teviq.in",
  "https://dashboard.teviq.in",
  "https://teviq-support-ai-dashboard-ph9p.vercel.app",
  "https://teviq-support-ai-backend.onrender.com"
]);

function httpsOrigin(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password &&
      !url.search && !url.hash && url.pathname === '/' ? url.origin : null;
  } catch { return null; }
}

export default defineConfig(({ mode }) => {
  if (mode === 'billing-test') {
    const env = loadEnv(mode, process.cwd(), 'VITE_');
    const origins = [env.VITE_API_BASE_URL, env.VITE_DASHBOARD_URL, env.VITE_TEST_SITE_URL].map(httpsOrigin);
    if (env.VITE_BILLING_TEST_ENABLED !== 'true' ||
        origins.some(origin => !origin || productionOrigins.has(origin)) ||
        new Set(origins).size !== 3) {
      throw new Error('Billing test site requires distinct isolated HTTPS site, API and dashboard URLs.');
    }
  }
  return { plugins: [react()] };
});
