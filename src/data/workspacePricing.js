export const includedCredits = 1000;
export const rechargeCredits = 1000;

export const workspaceRates = {
  INR: { market: 'India', monthlyMinor: 99900, rechargeMinor: 20000 },
  USD: { market: 'International', monthlyMinor: 1999, rechargeMinor: 399 },
};

export function formatPrice(amountMinor, currency) {
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: currency === 'INR' ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amountMinor / 100);
}

export function estimateWorkspace(credits, currency) {
  const { monthlyMinor, rechargeMinor } = workspaceRates[currency];
  const packs = Math.ceil(Math.max(0, credits - includedCredits) / rechargeCredits);
  return {
    availableCredits: includedCredits + packs * rechargeCredits,
    rechargeMinor: packs * rechargeMinor,
    totalMinor: monthlyMinor + packs * rechargeMinor,
  };
}

export const launchAvailability = 'Book a demo or request early access. Paid subscriptions, trial activation and credit recharges are not open yet.';
export const channelAvailability = 'Website chat is available to try on this site. WhatsApp and Instagram are included integration capabilities. Customer activation is subject to onboarding, account eligibility and provider approvals.';
export const trialAllowance = 'When trials open, each verified business is eligible for one trial with 500 credits.';
export const trialCarryForward = 'Eligible unused trial credits carry forward after your first paid activation succeeds. They expire at the end of that first paid billing cycle.';
export const trialTiming = {
  INR: 'For India, the first debit is scheduled 72 hours after setup. You have up to six hours to authorize. Trial access starts after authorization is verified and lasts approximately 66–72 hours.',
  USD: 'International trial and billing timing follows the terms for your market, which will be confirmed before authorization.',
};

export const pricingFaqs = [
  { question: 'What is included in the monthly subscription?', answer: 'One workspace with 1,000 monthly AI credits, unified conversations, AI that uses your business knowledge and human takeover. Website, WhatsApp and Instagram integration capabilities are included.' },
  { question: 'What are AI credits?', answer: 'Credits measure AI usage. Actual consumption depends on the length of conversations and the AI processing they require.' },
  { question: 'How does pay-as-you-go pricing work?', answer: 'When recharges open, you can purchase additional credits as needed. The published rate is ₹200 or $3.99 per 1,000 additional credits, depending on your market.' },
  { question: 'What happens when my included credits run out?', answer: 'AI can use any prepaid credits you have already added. If there are no eligible credits left, AI replies pause until you recharge or your next included credits become available. Your team can still reply manually.' },
  { question: 'Do I need a separate subscription for each channel?', answer: `All three integration capabilities are included in one workspace subscription. ${channelAvailability}` },
  { question: 'How does the trial work?', answer: `${trialAllowance} ${launchAvailability}` },
  { question: 'Can unused trial credits carry forward?', answer: trialCarryForward },
  { question: 'How can I request a demo or early access?', answer: 'Use Book a Free Demo for a guided walkthrough or Request Early Access to tell us you’d like to be contacted about onboarding.' },
];
