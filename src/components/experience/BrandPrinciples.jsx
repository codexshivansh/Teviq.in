import { FiBookOpen, FiUsers, FiMessageCircle } from 'react-icons/fi';

const principles = [
  { icon: FiBookOpen, title: 'Your knowledge, at the centre.', text: 'Answers grounded in your FAQs, policies and product details.' },
  { icon: FiMessageCircle, title: 'One conversation space.', text: 'Website, WhatsApp and Instagram, with channel activation subject to eligibility.' },
  { icon: FiUsers, title: 'Your team stays in control.', text: 'Step into the conversation whenever a personal touch matters.' },
];

export default function BrandPrinciples() {
  return <section className="brand-principles" aria-label="The Teviq approach">
    <div className="container-shell">
      <p className="brand-principles-label">THOUGHTFUL AI. BUILT AROUND YOUR BUSINESS.</p>
      <div className="brand-principles-grid">{principles.map(({icon: Icon, title, text}) =>
        <div className="brand-principle" key={title}><Icon aria-hidden="true" /><div><h2>{title}</h2><p>{text}</p></div></div>
      )}</div>
    </div>
  </section>;
}
