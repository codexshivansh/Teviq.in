import { useId, useState } from 'react';
import { FiArrowUpRight, FiCheck, FiGlobe, FiInstagram } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { Link } from '../lib/router';
import {
  channelAvailability, formatPrice, includedCredits, launchAvailability,
  pricingFaqs, rechargeCredits, trialAllowance, trialCarryForward, trialTiming, workspaceRates,
} from '../data/workspacePricing';
import { SectionIntro } from './experience/ExperienceSections';
import './workspacePricing.css';

const creditCount = new Intl.NumberFormat('en-US');
const workspaceFeatures = [
  `${creditCount.format(includedCredits)} monthly AI credits`,
  'Website, WhatsApp & Instagram integrations',
  'Unified customer inbox',
  'AI-powered customer support & sales',
  'Personalized AI powered by your business knowledge',
  'Seamless human takeover',
  'Flexible pay-as-you-go credit recharges',
];

export default function Pricing({ page = false }) {
  const [currency, setCurrency] = useState('INR');
  const faqId = useId();
  const { monthlyMinor, rechargeMinor } = workspaceRates[currency];
  const price = (minor) => formatPrice(minor, currency);

  return (
    <section id="pricing" className={`experience-section pricing-section ${page ? 'pricing-section--page' : ''}`}>
      <div className="container-shell">
        <div className="pricing-heading">
          <SectionIntro heading={page ? 'h1' : 'h2'} label="WORKSPACE PRICING"
            title={<>One workspace. <em>All three channels.</em></>}
            description="Start with monthly credits and top up when you need more." />
          <div className="workspace-currency" role="group" aria-label="Pricing currency">
            {Object.entries(workspaceRates).map(([code, { market }]) => (
              <button type="button" key={code} aria-pressed={currency === code} onClick={() => setCurrency(code)}>
                {market} · {code}
              </button>
            ))}
          </div>
        </div>

        <article className="workspace-price-card glass-panel">
          <div className="workspace-rate">
            <h3>Teviq Workspace</h3>
            <p className="workspace-price" aria-live="polite">{price(monthlyMinor)} <span>/ month</span></p>
            <p className="workspace-conversations">Estimated 200 AI conversations*</p>
            <p className="workspace-note">*Illustrative estimate only. Actual capacity varies with conversation length and complexity. Production performance has yet to be measured.</p>
            <section className="workspace-recharge">
              <h4>Pay-as-you-go</h4>
              <p><strong>{price(rechargeMinor)}</strong> / {creditCount.format(rechargeCredits)} additional credits</p>
              {currency === 'USD' && <small>International recharge rate · Coming soon</small>}
            </section>
            <div className="workspace-pricing-actions">
              <Link to="/book-demo" className="button-violet">Book a free demo <FiArrowUpRight aria-hidden="true" /></Link>
            </div>
            <p className="workspace-note">Request early access and discover how Teviq can work for your business.</p>
          </div>
          <div className="workspace-features">
            <section className="workspace-inclusions">
              <h4>Everything included in your workspace</h4>
              <ul>
                {workspaceFeatures.map((feature) => (
                  <li key={feature}>
                    <FiCheck className="workspace-feature-check" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </section>
            <p className="workspace-note"><span className="workspace-channel-icons" aria-hidden="true"><FiGlobe /><FaWhatsapp /><FiInstagram /></span>{channelAvailability}</p>
          </div>
        </article>

        <div className="workspace-pricing-terms">
          <details>
            <summary>Trial and billing terms</summary>
            <p>{launchAvailability}</p>
            <p>{trialAllowance} {trialCarryForward}</p>
            <p>{trialTiming[currency]}</p>
          </details>
          <Link to="/policies/pricing-and-plans">Read pricing terms <FiArrowUpRight aria-hidden="true" /></Link>
        </div>

        {page && (
          <section className="workspace-pricing-faq" aria-labelledby={`${faqId}-faq`}>
            <h2 id={`${faqId}-faq`}>Frequently asked questions</h2>
            {pricingFaqs.map(({ question, answer }) => (
              <details key={question}><summary>{question}</summary><p>{answer}</p></details>
            ))}
          </section>
        )}
      </div>
    </section>
  );
}
