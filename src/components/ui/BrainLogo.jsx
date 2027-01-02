import mascot from '../../assets/teviq-mascot.webp';

export default function BrainLogo({ className = '' }) {
  return <span className={`teviq-symbol brain-logo brand-assistant ${className}`}>
    <img src={mascot} alt="Teviq AI" width="48" height="48" loading="lazy" decoding="async" />
  </span>;
}
