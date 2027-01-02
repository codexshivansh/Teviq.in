import { FiArrowUpRight, FiMessageCircle } from 'react-icons/fi';
import mascot from '../assets/teviq-mascot.webp';
import { Link } from '../lib/router';
import Reveal from './experience/Reveal';
import { useSupportContact } from '../lib/useSupportContact';

export default function FinalCTA() {
  const contact = useSupportContact();
  const phone = String(contact?.phone || '').replace(/[^0-9]/g, '');
  return <section id="demo" className="closing-section"><div className="container-shell"><Reveal className="closing-card">
    <div className="closing-orbits" aria-hidden="true"><i/><i/><i/></div>
    <div className="closing-topline"><span>GOOD CONVERSATIONS START HERE.</span><span className="closing-spark" aria-hidden="true">✳</span></div>
    <div className="closing-story"><h2>See Teviq in action.<br /><em>Bring your questions.</em></h2>
      <div className="closing-mascot" aria-hidden="true"><img src={mascot} alt="" width="240" height="240" loading="lazy" decoding="async" /></div>
    </div>
    <div className="closing-bottom"><p>Explore support replies, sales questions and objection handling.<br />We’ll help you work out which channels fit your business.</p><div><Link to="/book-demo" className="button-white">Book a free demo <FiArrowUpRight /></Link>{/^\d{8,15}$/.test(phone) ? <a href={`https://wa.me/${phone}`} className="closing-chat"><FiMessageCircle /> Or say hello on WhatsApp</a> : null}</div></div>
  </Reveal></div></section>;
}
