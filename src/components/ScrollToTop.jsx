import { useEffect } from 'react';
import { useLocation } from '../lib/router';

function ScrollToTop() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
        const frame = window.requestAnimationFrame(() => target.scrollIntoView({ behavior, block: 'start' }));
        return () => window.cancelAnimationFrame(frame);
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location]);

  return null;
}

export default ScrollToTop;
