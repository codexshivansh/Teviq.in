import { useId, useState } from 'react';
import { FiArrowUpRight, FiCheck } from 'react-icons/fi';
import { Link } from '../lib/router';
import {
  channelAvailability, estimateWorkspace, formatPrice, includedCredits, launchAvailability,
  pricingFaqs, rechargeCredits, trialAllowance, trialCarryForward, trialTiming, workspaceRates,
} from '../data/workspacePricing';
import { SectionIntro } from './experience/ExperienceSections';
import './workspacePricing.css';


const creditCount = new Intl.NumberFormat('en-US');
const workspaceFeatures = [
  'Website AI, WhatsApp and Instagram integrations',
  'Unified customer conversations',
  'AI grounded in your business knowledge',
  'Human takeover when your team needs to step in',
];

export default function Pricing({ page = false }) {
  const [currency, setCurrency] = useState('INR');
  const [credits, setCredits] = useState(2000);
  const creditsId = useId();
  const { monthlyMinor, rechargeMinor } = workspaceRates[currency];
  const estimate = estimateWorkspace(credits, currency);
  const price = (minor) => formatPrice(minor, currency);

  return (
    <section id="pricing" className={`experience-section pricing-section ${page ? 'pricing-section--page' : ''}`}>
      <div className="container-shell">
        <div className="pricing-heading">
          <SectionIntro heading={page ? 'h1' : 'h2'} label="WORKSPACE PRICING"
            title={<>Simple pricing.<br /><em>Powerful AI.</em></>}
            description="One workspace with all three channel integrations. Start with monthly credits and recharge as you grow." />
          <div className="workspace-currency" role="group" aria-label="Pricing currency">
            {Object.entries(workspaceRates).map(([code, { market }]) => (
              <button type="button" key={code} aria-pressed={currency === code} onClick={() => setCurrency(code)}>
                {market} · {code}
              </button>
            ))}
          </div>
        </div>

        <div className="workspace-pricing-grid">
          <article className="workspace-price-card workspace-price-card--primary">
            <h3>Teviq workspace</h3>
            <p className="workspace-price">{price(monthlyMinor)} <span>/ month</span></p>
            <p className="workspace-allowance">{creditCount.format(includedCredits)} monthly credits included</p>
            <ul>
              {workspaceFeatures.map((feature) => <li key={feature}><FiCheck aria-hidden="true" />{feature}</li>)}
            </ul>
            <p className="workspace-note">{channelAvailability}</p>
            <div className="workspace-pricing-actions">
              <Link to="/book-demo" className="button-violet">Book a Free Demo <FiArrowUpRight aria-hidden="true" /></Link>
              <Link to="/book-demo?intent=early-access" className="button-outline">Request Early Access <FiArrowUpRight aria-hidden="true" /></Link>
            </div>
            <p className="workspace-note">{launchAvailability}</p>
          </article>

          <article className="workspace-price-card">
            <h3>Scale without switching plans.</h3>
            <p className="workspace-price">{price(rechargeMinor)} <span>/ {creditCount.format(rechargeCredits)} additional credits</span></p>
            <p className="workspace-note">Pay as you go with prepaid credit recharges. Actual credit use varies with conversation length and AI processing.</p>
            <div className="workspace-calculator">
              <label htmlFor={creditsId}>Estimated monthly credit use</label>
              <input id={creditsId} type="range" min="1000" max="10000" step="100" value={credits}
                onChange={(event) => setCredits(Number(event.target.value))}
                aria-valuetext={`${creditCount.format(credits)} credits`} />
              <div className="workspace-range-labels" aria-hidden="true"><span>1,000</span><strong>{creditCount.format(credits)}</strong><span>10,000</span></div>
              <div className="workspace-estimate" aria-live="polite" aria-atomic="true">
                <dl>
                  <div><dt>Workspace subscription</dt><dd>{price(monthlyMinor)}</dd></div>
                  <div><dt>Illustrative recharge</dt><dd>{price(estimate.rechargeMinor)}</dd></div>
                  <div><dt>Credits available</dt><dd>{creditCount.format(estimate.availableCredits)}</dd></div>
                  <div className="workspace-estimate-total"><dt>Estimated monthly total</dt><dd>{price(estimate.totalMinor)}</dd></div>
                </dl>
              </div>
              <p className="workspace-note">This estimate combines the subscription and optional recharges. Extra usage is budgeted in blocks of 1,000 credits.</p>
            </div>
          </article>
        </div>

        <div className="workspace-pricing-terms">
          <details>
            <summary>Trial and billing terms</summary>
            <p>{trialAllowance} {trialCarryForward}</p>
            <p>{trialTiming[currency]}</p>
          </details>
          <Link to="/policies/pricing-and-plans">Read pricing terms <FiArrowUpRight aria-hidden="true" /></Link>
        </div>

        {page && (
          <section className="workspace-pricing-faq" aria-labelledby={`${creditsId}-faq`}>
            <h2 id={`${creditsId}-faq`}>Pricing questions</h2>
            {pricingFaqs.map(({ question, answer }) => (
              <details key={question}><summary>{question}</summary><p>{answer}</p></details>
            ))}
          </section>
        )}
      </div>
    </section>
  );
}
