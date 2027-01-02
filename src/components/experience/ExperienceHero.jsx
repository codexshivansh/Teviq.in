import { useId } from 'react';
import { FiArrowRight, FiArrowUpRight, FiGlobe, FiPlay } from 'react-icons/fi';
import { FaWhatsapp, FaInstagram } from 'react-icons/fa';
import { HiSparkles } from 'react-icons/hi2';
import { Link } from '../../lib/router';
import { formatPrice, workspaceRates } from '../../data/workspacePricing';
import heroBot from '../../assets/teviq-hero.jpg';
import BrandPrinciples from './BrandPrinciples';
import ProductExperience from './ProductExperience';
import './landing.css';

const channels = [
  ['WhatsApp', FaWhatsapp],
  ['Instagram', FaInstagram],
  ['Website', FiGlobe],
];

function AssistantOrbit() {
  const shape = useId();
  return (
    <div className="assistant-orbit" role="group" aria-label="Choose a sample conversation">
      <div className="orbit-loop" aria-hidden="true" />
      <div className="orbit-loop orbit-back" aria-hidden="true" />
      <div className="orbit-base" aria-hidden="true"><span /></div>
      <div className="orbit-face" aria-hidden="true">
        {/* Frame the original full-resolution mascot inside its silhouette. */}
        <svg viewBox="246 219 581 558" focusable="false">
          <defs>
            <clipPath id={shape}>
              <path d="M289 401C323 297 425 223 538 223C654 223 753 293 788 399L791 399C827 419 840 559 782 580L778 576Q753 627 712 662L748 770Q749 774 744 772L608 716C478 750 348 681 296 568L287 577C231 556 243 412 282 396Z" />
            </clipPath>
          </defs>
          <image width="1066" height="960" clipPath={`url(#${shape})`} href={heroBot} />
        </svg>
      </div>
      {channels.map(([name, Icon]) => (
        <Link key={name} className={`channel-lens lens-${name.toLowerCase()}`}
          to={`/?channel=${name.toLowerCase()}#workspace`}
          aria-label={`Preview ${name} conversation`} title={`Preview ${name} chat`}>
          <Icon aria-hidden="true" />
        </Link>
      ))}
      <i className="dewdrop drop-one" /><i className="dewdrop drop-two" />
      <i className="dewdrop drop-three" />
    </div>
  );
}

export default function ExperienceHero() {
  return (
    <>
      <section id="top" className="liquid-hero">
        <div className="container-shell launch-grid">
          <div className="launch-copy">
            <span className="launch-label"><HiSparkles /> Built for B2B &amp; D2C</span>
            <h1>AI support that<br /><em>helps you sell.</em></h1>
            <p>Teviq uses your business knowledge to answer questions and guide buyers across your website, WhatsApp and Instagram.</p>
            <div className="launch-actions">
              <Link to="/book-demo" className="button-violet">Book a free demo <FiArrowUpRight /></Link>
              <Link to="/#workspace" className="button-outline"><FiPlay /> See it in action</Link>
            </div>
            <Link className="launch-price" to="/pricing">
              From {formatPrice(workspaceRates.INR.monthlyMinor, 'INR')}/month in India <FiArrowRight />
            </Link>
          </div>
          <AssistantOrbit />
        </div>
        <BrandPrinciples />
      </section>
      <section className="workspace-tour container-shell" id="workspace" aria-label="Interactive product demo">
        <h2>Three channels. <em>One inbox.</em></h2>
        <ProductExperience />
        <Link className="button-text" to="/live-demo">Explore demo storefronts <FiArrowUpRight /></Link>
      </section>
    </>
  );
}
