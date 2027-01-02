import darkWordmark from '../../assets/teviq-wordmark-dark.png';
import lightWordmark from '../../assets/teviq-wordmark-light.png';

export default function BrandLogo({ variant = 'light', className = '' }) {
  return <img src={variant === 'dark' ? lightWordmark : darkWordmark} alt="Teviq.in"
    width="1003" height="301" decoding="async" className={`brand-wordmark w-auto object-contain ${className}`} />;
}
