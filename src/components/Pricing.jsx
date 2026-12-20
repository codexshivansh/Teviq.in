import { useEffect, useState } from 'react';
import { FiArrowUpRight, FiCheck, FiInstagram } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { Link } from '../lib/router';
import { billingTestAvailable, isStagingSite } from '../lib/billingTest';
import { pricingPlans } from '../data/content';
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
