import { FiBookOpen, FiLayers, FiUsers } from 'react-icons/fi';

const principles = [
  { icon: FiBookOpen, title: 'Your business knowledge', text: 'Answers based on your products, FAQs and policies.' },
  { icon: FiLayers, title: 'One shared inbox', text: 'Keep website chats, WhatsApp and Instagram DMs together.' },
  { icon: FiUsers, title: 'Human handoff', text: 'Your team can step into any conversation with the full history.' },
];

export default function BrandPrinciples() {
  return (
    <div className="container-shell">
      <ul className="principles glass-panel" aria-label="The Teviq approach">
        {principles.map(({icon: Icon, title, text}) => (
          <li key={title}>
            <span className="principle-symbol"><Icon aria-hidden="true" /></span>
            <div><h2>{title}</h2><p>{text}</p></div>
          </li>
        ))}
      </ul>
    </div>
  );
}
