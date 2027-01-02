import { FiArrowRight, FiBookOpen, FiHelpCircle } from 'react-icons/fi';
import { Link } from '../lib/router';
import FinalCTA from '../components/FinalCTA';
import './information.css';

export default function PlaceholderPage({ eyebrow, title, subtitle }) {
  const Icon = eyebrow === 'BLOG' ? FiBookOpen : FiHelpCircle;
  return (
    <main>
      <section className="info-page info-missing">
        <div className="glass-panel info-intro">
          <p className="info-kicker"><span className="info-icon"><Icon aria-hidden="true" /></span>{eyebrow}</p>
          <h1>{title}</h1>
          <p className="info-summary">{subtitle}</p>
          <div className="info-actions">
            <Link to="/book-demo" className="button-violet">
              Book a Free Demo <FiArrowRight aria-hidden="true" />
            </Link>
            <Link to="/policies" className="button-outline">View policies</Link>
          </div>
        </div>
      </section>
      <FinalCTA />
    </main>
  );
}
