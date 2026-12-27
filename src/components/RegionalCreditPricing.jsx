import { useEffect, useState } from 'react';
import { FiCheck } from 'react-icons/fi';
import { Link } from '../lib/router';
import { formatRegionalPrice, pricingMarkets, readRegionalCreditPreview, regionalCreditPreviewVersion } from '../lib/regionalCreditPricing';
import Reveal from './experience/Reveal';
import { SectionIntro } from './experience/ExperienceSections';

function RegionalPriceCard({ offer }) {
  const { label, currency, locale } = pricingMarkets[offer.market];
  const { authorizationWindowHours, minimumAccessHours, maximumAccessHours, firstChargeAfterSetupHours } = offer.trial;
  const accessHours = minimumAccessHours === maximumAccessHours ? maximumAccessHours : `${minimumAccessHours}–${maximumAccessHours}`;
  return <Reveal className="new-price-card regional-pricing-card">
    <div className="regional-pricing-market"><h3>{label}</h3><span>{currency}</span></div>
    <p className="plan-amount">{formatRegionalPrice(offer.amountMinor, offer.market)}<span>/ month</span></p>
    <p className="credit-pricing-allowance">{offer.monthlyCredits.toLocaleString(locale)} AI credits per paid month</p>
    <p className="regional-pricing-recharge"><strong>{formatRegionalPrice(offer.recharge.amountMinor, offer.market)}</strong> per {offer.recharge.priceQuantity.toLocaleString(locale)} additional credits</p>
    <p className="regional-pricing-trial">Eligible verified businesses authorize AutoPay within {authorizationWindowHours} hours of setup. AI trial access lasts {accessHours} hours after verified authorization. The first monthly charge is scheduled {firstChargeAfterSetupHours} hours after setup.</p>
  </Reveal>;
}

export default function RegionalCreditPricing({ page }) {
  const [catalog, setCatalog] = useState(null);
  const [unavailable, setUnavailable] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      controller.abort();
      setUnavailable(true);
    }, 8000);

    async function loadPricing() {
      try {
        const url = new URL('/api/checkout-plans', import.meta.env.VITE_API_BASE_URL);
        url.searchParams.set('offer', regionalCreditPreviewVersion);
        const response = await fetch(url, { signal: controller.signal, cache: 'no-store', redirect: 'error' });
        const validated = response.ok && readRegionalCreditPreview(await response.json());
        if (controller.signal.aborted) return;
        if (validated) setCatalog(validated);
        else setUnavailable(true);
      } catch {
        if (!controller.signal.aborted) setUnavailable(true);
      } finally {
        clearTimeout(timeout);
      }
    }

    loadPricing();
    return () => { clearTimeout(timeout); controller.abort(); };
  }, [attempt]);

  return <section id="pricing" className={`experience-section pricing-section ${page ? 'pricing-section--page' : ''}`}>
    <div className="container-shell">
      <SectionIntro heading={page ? 'h1' : 'h2'} label="REGIONAL PRICING PREVIEW" title={<>One plan. <em>All three channels.</em></>}
        description="Compare monthly pricing for India and international businesses. Checkout is unavailable in this preview." />
      {catalog ? <>
        <div className="credit-pricing-layout regional-pricing-layout">
          {catalog.offers.map(offer => <RegionalPriceCard key={offer.market} offer={offer} />)}
        </div>
        <div className="regional-pricing-details">
          <h3>Included in both markets</h3>
          <ul className="regional-pricing-channels">
            {['Website', 'WhatsApp', 'Instagram'].map(channel => <li key={channel}><FiCheck aria-hidden="true" />{channel}</li>)}
          </ul>
          <p>One credit represents 1,000 tokens. Applicable taxes and external messaging charges may be separate.</p>
        </div>
        <Link to="/policies/pricing-and-plans" className="button-text">Read pricing and plan terms</Link>
      </> : <div className="credit-pricing-status regional-pricing-status">
        <p role="status">{unavailable ? 'Regional pricing is temporarily unavailable.' : 'Checking regional pricing…'}</p>
        {unavailable && <button type="button" className="button-outline" onClick={() => {
          setUnavailable(false);
          setAttempt(value => value + 1);
        }}>Retry pricing</button>}
      </div>}
    </div>
  </section>;
}
