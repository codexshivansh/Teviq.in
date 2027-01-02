import { FiArrowRight, FiCreditCard, FiFileText, FiMessageCircle, FiRefreshCw, FiShield, FiSliders, FiTag } from 'react-icons/fi';
import { Link } from '../lib/router';
import { publicPolicies } from '../data/policies';
import './information.css';

const categoryIcons = {
  'refund-policy': FiCreditCard,
  'subscription-cancellation': FiRefreshCw,
  privacy: FiShield,
  'pricing-and-plans': FiTag,
  'support-response-time': FiMessageCircle,
  'setup-and-onboarding': FiSliders,
};

export default function PoliciesPage() {
  return (
    <main className="info-page">
      <div className="container-shell">
        <header className="policy-intro">
          <div>
            <p className="info-kicker">Policies &amp; service information</p>
            <h1>Clear terms, without <em>the fine-print maze.</em></h1>
          </div>
          <div>
            <p className="info-summary">
              Review Teviq's current subscription, data, pricing, support, and onboarding policies. Each page uses the same approved information available to Teviq Support AI.
            </p>
            <p className="info-note">Each policy page shows its own last-updated date.</p>
          </div>
        </header>

        <div className="policy-directory">
          {publicPolicies.map((policy) => {
            const Icon = categoryIcons[policy.slug] || FiFileText;
            return (
              <article key={policy.slug} className="policy-card glass-panel">
                <p className="info-kicker"><span className="info-icon"><Icon aria-hidden="true" /></span>{policy.label}</p>
                <h2>{policy.title}</h2>
                <p>{policy.summary}</p>
                <Link to={policy.href} className="policy-read" aria-label={`Read policy · ${policy.title}`}>
                  Read policy <FiArrowRight aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
