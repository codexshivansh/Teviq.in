import { formatPrice, includedCredits, workspaceRates } from '../src/data/workspacePricing.js';

const previewConfig = {
  themeColor: '#6336be',
  appearance: { statusText: 'Local preview', font: 'sans' },
  welcomeTitle: 'How can I help?',
  inputPlaceholder: 'Ask about Teviq…',
  welcomeBody: 'Try a sample conversation about Teviq. Replies are simulated on this device.',
  quickReplies: ['Pricing and plans', 'Supported channels', 'Getting started', 'Book a demo'],
  supportContact: { email: 'support@example.test' },
};

function sampleReply(message) {
  if (/pric|cost|plan|credit/i.test(message)) {
    const monthly = code => formatPrice(workspaceRates[code].monthlyMinor, code);
    return `A workspace includes ${includedCredits.toLocaleString('en-US')} monthly AI credits for ${monthly('INR')} in India or ${monthly('USD')} internationally. Paid subscriptions are not open yet.`;
  }
  if (/channel|whatsapp|instagram|website/i.test(message)) {
    return 'Teviq brings website chat, WhatsApp and Instagram into one inbox. Messaging channels require onboarding and provider approval.';
  }
  if (/book|demo|human|support/i.test(message)) {
    return 'Choose Book a free demo to explore the form. This preview won’t contact anyone or schedule a meeting.';
  }
  if (/start|setup|set up|install/i.test(message)) {
    return 'Add your FAQs and product details, connect a channel, then test the answers with your team before going live.';
  }
  return 'I can show sample answers about pricing, channels and setup. What would you like to explore?';
}

// Exercise the bundled widget without forwarding messages or storing a transcript.
export default {
  name: 'teviq-local-preview',
  apply: 'serve',
  transformIndexHtml(html) {
    return html
      .replace(/<link rel="(?:dns-prefetch|preconnect)"[^>]*>/g, '')
      .replace(/<script[^>]*googletagmanager\.com[^>]*><\/script>/g, '')
      .replace(/<script>\s*window\.dataLayer\b[\s\S]*?<\/script>/g, '')
      .replace(/data-api-url="[^"]*"/, 'data-api-url="/__preview"');
  },
  configureServer(server) {
    server.middlewares.use('/__preview/api', async (req, res) => {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Cache-Control', 'no-store');
      if (req.method === 'GET' && req.url === '/brand-config/teviq') {
        return res.end(JSON.stringify(previewConfig));
      }
      if (req.method !== 'POST' || req.url !== '/chat') {
        res.statusCode = 404;
        return res.end('{}');
      }
      try {
        let body = '';
        for await (const chunk of req.setEncoding('utf8')) {
          if (body.length + chunk.length > 16384) {
            res.statusCode = 413;
            return res.end('{}');
          }
          body += chunk;
        }
        const reply = sampleReply(JSON.parse(body).message);
        setTimeout(() => res.end(JSON.stringify({ reply })), 350);
      } catch {
        res.statusCode = 400;
        res.end('{}');
      }
    });
  },
};
