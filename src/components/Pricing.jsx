import { useEffect, useState } from 'react';
import { FiArrowUpRight, FiCheck, FiInstagram } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { Link } from '../lib/router';
import { billingTestAvailable, creditPricingPreview, isStagingSite } from '../lib/billingTest';
import { pricingPlans } from '../data/content';
import RegionalCreditPricing from './RegionalCreditPricing';
import Reveal from './experience/Reveal';
import { SectionIntro } from './experience/ExperienceSections';

const channelBadges = [
  { label: 'Website', style: 'web', Icon: null },
  { label: 'WhatsApp', style: 'whatsapp', Icon: FaWhatsapp },
  { label: 'Instagram', style: 'instagram', Icon: FiInstagram },
];
const channelFeature = {
  'Website widget': 'widget',
  WhatsApp: 'whatsapp',
  'Instagram DM': 'instagram',
};
const creditOfferVersion = 'credit-subscription-inr-v1';

function matchedCreditOffer(offer) {
  const terms = offer?.trial;
  return offer?.version === creditOfferVersion && offer.name === 'Teviq' && offer.currency === 'INR' &&
    offer.interval === 'month' && Number.isSafeInteger(offer.amountMinor) && offer.amountMinor > 0 &&
    Number.isSafeInteger(offer.monthlyCredits) && offer.monthlyCredits > 0 && offer.trialDays === 3 &&
    Array.isArray(offer.channels) && offer.channels.length === 3 &&
    ['widget', 'whatsapp', 'instagram'].every(channel => offer.channels.includes(channel)) &&
    terms?.requiresAutopay === true && terms.accessHours === offer.trialDays * 24 &&
    Number.isSafeInteger(terms.authorizationWindowHours) && terms.authorizationWindowHours > 0 &&
    Number.isSafeInteger(terms.firstChargeAfterSetupHours) &&
    terms.firstChargeAfterSetupHours === terms.accessHours + terms.authorizationWindowHours;
}

function CreditPricing({ page }) {
  const [offer, setOffer] = useState(null);
  const [status, setStatus] = useState('loading');
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      controller.abort();
      setStatus('unavailable');
    }, 8000);
    const url = new URL('/api/checkout-plans', import.meta.env.VITE_API_BASE_URL);
    url.searchParams.set('offer', creditOfferVersion);
    fetch(url, { signal: controller.signal, cache: 'no-store' })
      .then(response => {
        if (!response.ok) throw new Error('checkout_unavailable');
        return response.json();
      })
      .then(({ offer }) => {
        if (controller.signal.aborted) return;
        if (!matchedCreditOffer(offer)) throw new Error('checkout_unavailable');
        setOffer(offer);
        setStatus('ready');
      })
      .catch(() => { if (!controller.signal.aborted) setStatus('unavailable'); })
      .finally(() => clearTimeout(timeout));
    return () => { clearTimeout(timeout); controller.abort(); };
  }, [attempt]);

  const price = status === 'ready' && new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: offer.currency, minimumFractionDigits: offer.amountMinor % 100 === 0 ? 0 : 2
  }).format(offer.amountMinor / 100);
  return <section id="pricing" className={`experience-section pricing-section ${page ? 'pricing-section--page' : ''}`}>
    <div className="container-shell">
      <SectionIntro heading={page ? 'h1' : 'h2'} label="PRICING" title={<>One plan. <em>Every channel.</em></>}
        description="Use Teviq AI on your website, WhatsApp and Instagram from one workspace." />
      <div className="credit-pricing-layout">
        <Reveal className="new-price-card credit-pricing-card">
          <h3>Teviq</h3>
          <div className="plan-channel-badges" aria-label="Included channels">
            {channelBadges.map(({ label, style, Icon }) => <div key={label} className={`plan-channel-badge badge-${style}`}>
              <span className="channel-badge-symbol" aria-hidden="true">{Icon ? <Icon /> : <b>www</b>}</span><span>{label}</span>
            </div>)}
          </div>
          {status === 'ready' ? <>
            <p className="plan-amount">{price}<span>/ month</span></p>
            <p className="credit-pricing-allowance">{offer.monthlyCredits.toLocaleString('en-IN')} AI credits per paid cycle</p>
            <ul>
              <li><FiCheck />Unified inbox with human takeover</li>
              <li><FiCheck />AI answers from your business knowledge</li>
              <li><FiCheck />Usage and billing controls</li>
            </ul>
            <div className="credit-trial-terms">
              <h4>Before you start the trial</h4>
              <p>Authorize AutoPay within {offer.trial.authorizationWindowHours} hours of setup to get at least {offer.trial.accessHours} hours of AI trial access.</p>
              <p>The first {price} monthly charge is scheduled {offer.trial.firstChargeAfterSetupHours} hours after setup. Review any authorization charge and applicable taxes at checkout.</p>
              <p>You can request cancellation in Plans &amp; payment. Razorpay must confirm it before the first charge is due to stop that charge.</p>
            </div>
            <a href={new URL('/billing?plan=teviq', import.meta.env.VITE_DASHBOARD_URL).href}
              className="button-violet">Start your {offer.trialDays}-day trial <FiArrowUpRight aria-hidden="true" /></a>
            <p className="credit-pricing-note">Test checkout is available to eligible staging workspaces.</p>
          </> : <div className="credit-pricing-status">
            <p role="status">{status === 'loading' ? 'Checking current pricing…' : 'Pricing is temporarily unavailable.'}</p>
            {status === 'unavailable' && <button type="button" onClick={() => {
              setStatus('loading');
              retry(value => value + 1);
            }} className="button-outline">Retry pricing</button>}
          </div>}
        </Reveal>
        <Reveal className="credit-pricing-details">
          <h3>How credits work</h3>
          <p>Credits are used when Teviq AI handles customer conversations. Longer or more complex conversations may use more credits.</p>
          {status === 'ready' && <p>That’s about {(offer.monthlyCredits / 10).toLocaleString('en-IN', { maximumFractionDigits: 0 })}–{(offer.monthlyCredits / 5).toLocaleString('en-IN', { maximumFractionDigits: 0 })} standard conversations per paid cycle, depending on usage.</p>}
          <h3>Need more credits?</h3>
          <p>Use Manual Recharge to add credits. You’ll see applicable taxes and the total before paying. Auto Recharge is currently unavailable.</p>
          <p>WhatsApp message charges may be separate. <Link to="/policies/pricing-and-plans">View plan terms <FiArrowUpRight aria-hidden="true" /></Link></p>
        </Reveal>
      </div>
    </div>
  </section>;
}

function catalogMatchesDisplayedPlans(catalog) {
  return pricingPlans.every(plan => {
    const live = catalog[plan.name];
    const displayedChannels = plan.channels.map(channel => channelFeature[channel]);
    return Number.isSafeInteger(live?.amount_paise) && live.amount_paise > 0 &&
      live.currency === 'INR' && Array.isArray(live.features) &&
      displayedChannels.every(Boolean) && live.features.length === displayedChannels.length &&
      displayedChannels.every(channel => live.features.includes(channel));
  });
}
export default function Pricing({ page = false }) {
  if (!creditPricingPreview()) return <LegacyPricing page={page} />;
  if (import.meta.env.VITE_REGIONAL_CREDIT_PRICING_TEST_ENABLED === 'true') return <RegionalCreditPricing page={page} />;
  return <CreditPricing page={page} />;
}

function LegacyPricing({ page }) {
  const [selected, setSelected] = useState(2);
  const [currentPrices, setCurrentPrices] = useState(null);
  const [priceUnavailable, setPriceUnavailable] = useState(false);
  useEffect(() => {
    if (isStagingSite() && !billingTestAvailable()) {
      setPriceUnavailable(true);
      return;
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => { setPriceUnavailable(true); controller.abort(); }, 8000);
    const script = document.querySelector('script[data-brand-id="teviq"][data-api-url]');
    const base = (import.meta.env.VITE_API_BASE_URL || script?.getAttribute('data-api-url') || '').replace(/\/$/, '');
    if (!base) { setPriceUnavailable(true); clearTimeout(timeout); return () => controller.abort(); }
    fetch(`${base}/api/checkout-plans`, { signal: controller.signal, cache: 'no-store' })
      .then(response => response.ok ? response.json() : Promise.reject(new Error('catalog_unavailable')))
      .then(data => {
        if (controller.signal.aborted) return;
        if (!Array.isArray(data.plans) || (isStagingSite() && data.plans.length !== pricingPlans.length)) {
          throw new Error('catalog_mismatch');
        }
        const prices = Object.fromEntries(data.plans.map(plan => [plan.name, plan]));
        if (!catalogMatchesDisplayedPlans(prices)) throw new Error('catalog_mismatch');
        setCurrentPrices(prices);
      })
      .catch(() => { if (!controller.signal.aborted) setPriceUnavailable(true); })
      .finally(() => clearTimeout(timeout));
    return () => { clearTimeout(timeout); controller.abort(); };
  }, []);
  return <section id="pricing" className={`experience-section pricing-section ${page ? 'pricing-section--page' : ''}`}>
    <div className="container-shell">
      <div className="pricing-heading"><SectionIntro heading={page ? 'h1' : 'h2'} label="SIMPLE MONTHLY PLANS" title={<>Choose your channels.<br /><em>Pick your plan.</em></>} description="Website only, website + WhatsApp, or all three channels. Start with the conversations you need to handle today." />
        <Reveal className="plan-picker"><span>Where do your customers reach you?</span><div role="group" aria-label="Highlight a plan by channel">{['Website', '+ WhatsApp', '+ Instagram'].map((name,index) => <button key={name} aria-pressed={selected === index} onClick={() => setSelected(index)} className={selected === index ? 'selected' : ''}>{name}</button>)}</div></Reveal>
      </div>
      <div className="new-pricing-grid">{pricingPlans.map((plan,index) => <Reveal key={plan.name} delay={index * 0.07} className={`new-price-card ${selected === index ? 'is-selected' : ''}`}>
        <div className="price-card-top"><span className="plan-number">0{index+1}</span><span className="plan-selection-label">{selected === index ? 'YOUR SELECTED CHANNELS' : index === 2 ? 'THE COMPLETE PICTURE' : 'YOUR NEXT CHAPTER'}</span></div>
        <h3>{plan.name}</h3><p className="plan-description">{plan.tagline}</p>
        <div className="plan-amount">{currentPrices?.[plan.name] ? `₹${(currentPrices[plan.name].amount_paise / 100).toLocaleString('en-IN')}` : priceUnavailable ? 'Ask for price' : 'Checking price'}{currentPrices?.[plan.name] ? <span>/ month</span> : null}</div>
        <div className="plan-channel-badges" aria-label={`${plan.name} channels`}>
          {plan.channels.map((channel,i) => { const { label, style, Icon }=channelBadges[i]; return <div key={channel} className={`plan-channel-badge badge-${style}`}><span className="channel-badge-symbol" aria-hidden="true">{Icon ? <Icon /> : <b>www</b>}</span><span>{label}</span></div>; })}
        </div>
        {isStagingSite() ? (
          billingTestAvailable() && currentPrices?.[plan.name]
            ? <a href={new URL(`/billing?plan=${plan.name.toLowerCase()}`, import.meta.env.VITE_DASHBOARD_URL).href}
                className={selected === index ? 'button-violet' : 'button-outline'}>Try {plan.name} checkout <FiArrowUpRight /></a>
            : <button type="button" className="button-outline" disabled>
                {billingTestAvailable() && !priceUnavailable ? 'Checking checkout' : 'Checkout unavailable'}
              </button>
        ) : <Link to="/book-demo" className={selected === index ? 'button-violet' : 'button-outline'}>Choose {plan.name} <FiArrowUpRight /></Link>}
        <div className="plan-features-heading">WHAT'S INCLUDED</div><ul>{plan.features.map(feature => <li key={feature}><FiCheck />{feature}</li>)}</ul>
      </Reveal>)}</div>
      <Reveal className="pricing-notes"><p>Current catalog prices · Per store · Billed monthly</p><p>Applicable WhatsApp message charges may be separate from your Teviq plan. <Link to="/policies/pricing-and-plans">View plan terms <FiArrowUpRight /></Link></p></Reveal>
    </div>
  </section>;
}
