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
  'Unified customer conversations',
  'AI grounded in your business knowledge',
  'Human takeover when your team needs to step in',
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
            title={<>Simple pricing.<br /><em>Powerful AI.</em></>}
            description="One workspace. Every channel. Pay for the intelligence you use." />
          <div className="workspace-currency" role="group" aria-label="Pricing currency">
            {Object.entries(workspaceRates).map(([code, { market }]) => (
              <button type="button" key={code} aria-pressed={currency === code} onClick={() => setCurrency(code)}>
                {market} · {code}
              </button>
            ))}
          </div>
        </div>

        <article className="workspace-price-card">
          <h3>Teviq Workspace</h3>
          <p className="workspace-price">{price(monthlyMinor)} <span>/ month</span></p>
          <p className="workspace-allowance">{creditCount.format(includedCredits)} monthly AI credits included</p>
          <p className="workspace-conversations">Estimated 200 AI conversations*</p>
          <p className="workspace-note">*Illustrative estimate only. Actual capacity varies with conversation length and complexity. Production performance has yet to be measured.</p>
          <section className="workspace-recharge">
            <h4>Pay-as-you-go</h4>
            <p><strong>{price(rechargeMinor)}</strong> / {creditCount.format(rechargeCredits)} additional credits</p>
            <small>{currency === 'INR' ? 'Proposed India recharge rate · Coming soon' : 'International recharge rate · Coming soon'}</small>
          </section>
          <div className="workspace-channels">
            <span><FiGlobe aria-hidden="true" /> Website</span>
            <span><FaWhatsapp aria-hidden="true" /> WhatsApp</span>
            <span><FiInstagram aria-hidden="true" /> Instagram</span>
          </div>
          <ul>
            {workspaceFeatures.map((feature) => <li key={feature}><FiCheck aria-hidden="true" />{feature}</li>)}
          </ul>
          <p className="workspace-note">{channelAvailability}</p>
          <div className="workspace-pricing-actions">
            <Link to="/book-demo" className="button-violet">Book a Free Demo <FiArrowUpRight aria-hidden="true" /></Link>
          </div>
          <p className="workspace-note">Get an early look with a guided demo. {launchAvailability}</p>
        </article>

        <div className="workspace-pricing-terms">
          <details>
            <summary>Trial and billing terms</summary>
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
