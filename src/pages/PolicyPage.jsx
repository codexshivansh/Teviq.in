import { FiArrowLeft, FiArrowRight, FiCalendar } from 'react-icons/fi';
import { Link, useParams } from '../lib/router';
import { policyBySlug, policyLastUpdated, publicPolicies } from '../data/policies';
import { useSupportContact } from '../lib/useSupportContact';
import './information.css';

export default function PolicyPage({ policySlug }) {
  const supportContact = useSupportContact();
  const params = useParams();
  const policy = policyBySlug[policySlug || params.policySlug];

  if (!policy) {
    return (
      <main className="info-page info-missing">
        <div className="glass-panel info-intro">
          <p className="info-kicker">Policy not found</p>
          <h1>This policy is not available.</h1>
          <Link to="/policies" className="button-violet">View all policies</Link>
        </div>
      </main>
    );
  }

  const relatedPolicies = publicPolicies.filter((item) => item.slug !== policy.slug).slice(0, 3);

  return (
    <main className="info-page">
      <div className="container-shell">
        <Link to="/policies" className="info-back">
          <FiArrowLeft aria-hidden="true" /> All policies
        </Link>
        <div className="policy-layout">
          <article>
            <header className="info-intro">
              <p className="info-kicker">{policy.label}</p>
              <h1>{policy.title}</h1>
              <p className="info-summary">{policy.summary}</p>
              <p className="info-note">
                <FiCalendar aria-hidden="true" /> Last updated {policy.lastUpdated || policyLastUpdated}
              </p>
            </header>
            <div className="glass-panel info-prose">
              {policy.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {policy.slug === 'support-response-time' && supportContact && (
                <div className="policy-contact">
                  {typeof supportContact.hours === 'string' && supportContact.hours ? <p>Current support hours: {supportContact.hours}</p> : null}
                  {typeof supportContact.phone === 'string' && supportContact.phone ? <p>Phone/WhatsApp: {supportContact.phone}</p> : null}
                  {typeof supportContact.email === 'string' && supportContact.email ? <p>Email: {supportContact.email}</p> : null}
                </div>
              )}
              <p className="info-note">
                Questions about this policy? Email <a href="mailto:helloteviq@gmail.com">helloteviq@gmail.com</a>.
              </p>
            </div>
          </article>

          <aside className="policy-related glass-panel">
            <h2>Related information</h2>
            <nav aria-label="Related policies">
              {policy.slug === 'privacy' && (
                <Link to="/data-deletion">Request data deletion <FiArrowRight aria-hidden="true" /></Link>
              )}
              {relatedPolicies.map((item) => (
                <Link key={item.slug} to={item.href}>
                  {item.title} <FiArrowRight aria-hidden="true" />
                </Link>
              ))}
            </nav>
          </aside>
        </div>
      </div>
    </main>
  );
}
