import { FiArrowLeft } from 'react-icons/fi';
import { Link } from '../lib/router';
import FinalCTA from '../components/FinalCTA';
import './information.css';

function LegalPage({ type }) {
  const isPrivacy = type === 'privacy';
  const title = isPrivacy ? 'Privacy Policy' : 'Terms of Service';
  const subtitle = isPrivacy
    ? 'How Teviq handles data, access, and customer support information.'
    : 'The service terms for using Teviq products and implementation support.';
  const points = isPrivacy
    ? ['We only use shared store and support data to configure and operate Teviq.', 'Sensitive issues can be escalated to your team for human review.', 'Brands can request updates or removal of implementation data by contacting Teviq.']
    : ['Teviq setup, pricing, and support terms are governed by the plan agreed with your team.', 'Brands are responsible for providing accurate store policies and support rules.', 'Support automation should be reviewed regularly as brand policies change.'];

  return (
    <main>
      <section className="info-page">
        <div className="container-shell info-article">
          <Link to="/policies" className="info-back"><FiArrowLeft aria-hidden="true" /> All policies</Link>
          <header className="info-intro">
            <p className="info-kicker">{isPrivacy ? 'PRIVACY' : 'TERMS'}</p>
            <h1>{title}</h1>
            <p className="info-summary">{subtitle}</p>
          </header>
          <ol className="glass-panel info-terms">
            {points.map((point, index) => (
              <li key={point}>
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <p>{point}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <FinalCTA />
    </main>
  );
}

export default LegalPage;
