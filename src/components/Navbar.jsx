import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll } from 'framer-motion';
import { Link, useLocation } from '../lib/router';
import { FiArrowUpRight, FiChevronDown, FiMenu, FiX } from 'react-icons/fi';
import BrandLogo from './ui/BrandLogo';

const links = [
  ['Home', '/'], ['Product', '/product'], ['Pricing', '/pricing'], ['Demos', '/live-demo'],
];
const resources = [
  ['Our approach', '/case-studies'], ['Policies & information', '/policies'],
  ['FAQs', '/#faq'],
];

export default function Navbar({ isMenuOpen, setIsMenuOpen, closeMenu }) {
  const location = useLocation();
  const [expanded, setExpanded] = useState(false);
  const resourcesRef = useRef(null);
  const menuButton = useRef(null);
  const header = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const close = () => { closeMenu(); setExpanded(false); };

  useEffect(() => { close(); }, [location]);
  useEffect(() => {
    const desktop = matchMedia('(min-width: 901px)');
    function dismiss(event) {
      if (!resourcesRef.current?.contains(event.target)) setExpanded(false);
      if (!header.current?.contains(event.target)) closeMenu();
    }
    function keyDown(event) {
      if (event.key === 'Escape') {
        if (expanded) resourcesRef.current?.querySelector('button')?.focus();
        if (isMenuOpen) menuButton.current?.focus();
        close();
      }
      if (event.key !== 'Tab' || !isMenuOpen) return;
      const items = [...header.current.querySelectorAll('a,button')].filter(el => el.getClientRects().length);
      const first = items[0], last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    desktop.addEventListener('change', close);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', keyDown);
    return () => {
      desktop.removeEventListener('change', close);
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', keyDown);
    };
  }, [isMenuOpen, expanded]);

  const current = location.pathname.replace(/\/$/, '') || '/';
  const item = ([label, href]) => {
    const active = current === href;
    return (
      <Link key={href} to={href} aria-current={active ? 'page' : undefined} onClick={close}>
        {active && !isMenuOpen && <motion.span className="nav-lens" layoutId="navigation-selection"
          transition={{ duration: reduce ? 0 : .32, ease: [.22,.76,.3,1] }} />}
        {label}
      </Link>
    );
  };

  return (
    <header ref={header} className="site-header">
      <nav className="site-nav" aria-label="Main navigation">
        <Link to="/" className="site-logo" aria-label="Teviq home" onClick={close}><BrandLogo /></Link>
        <div className="site-links">
          {links.map(item)}
          <div ref={resourcesRef} className="site-resources" onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
          }}>
            <button aria-expanded={expanded} aria-controls="resource-menu" onClick={() => setExpanded(!expanded)}>
              Resources <FiChevronDown />
            </button>
            {expanded && <div id="resource-menu">{resources.map(item)}</div>}
          </div>
        </div>
        <Link to="/book-demo" className="button-violet nav-book" onClick={close}>Book a demo <FiArrowUpRight /></Link>
        <button ref={menuButton} className="menu-toggle" aria-label={isMenuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={isMenuOpen} aria-controls="mobile-navigation" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <FiX /> : <FiMenu />}
        </button>
        <motion.span className="reading-progress" aria-hidden="true" style={{ scaleX: scrollYProgress }} />
      </nav>
      {isMenuOpen && <nav id="mobile-navigation" aria-label="Mobile navigation">
        {[...links, ...resources].map(item)}
        <Link to="/book-demo" className="button-violet" onClick={close}>Book a free demo <FiArrowUpRight /></Link>
      </nav>}
    </header>
  );
}
