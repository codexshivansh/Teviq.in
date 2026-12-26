import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Analytics } from '@vercel/analytics/react';
import { BrowserRouter, Route, Routes, useLocation } from './lib/router';
import { creditPricingPreview, isStagingSite } from './lib/billingTest';
import { seoByPath, siteUrl } from './data/content';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import ChatGreetingBubble from './components/ChatGreetingBubble';
import HomePage from './pages/HomePage';
import ProductPage from './pages/ProductPage';
import PricingPage from './pages/PricingPage';
import BookDemoPage from './pages/BookDemoPage';
import CaseStudiesPage from './pages/CaseStudiesPage';
import LiveDemoPage from './pages/LiveDemoPage';
import PlaceholderPage from './pages/PlaceholderPage';
import LegalPage from './pages/LegalPage';
import PoliciesPage from './pages/PoliciesPage';
import PolicyPage from './pages/PolicyPage';
import DataDeletionPage from './pages/DataDeletionPage';
import { rewrites } from '../vercel.json';

const publicPaths = new Set(['/', ...rewrites.map(({ source }) => source)]);

const creditPricingMetadata = {
  '/pricing': {
    title: 'Teviq Credit Subscription Preview',
    description: 'Preview the Teviq subscription for website, WhatsApp and Instagram, including AI credits, Manual Recharge and AutoPay trial terms.'
  },
  '/policies/pricing-and-plans': {
    title: 'Teviq Credit Subscription Terms Preview',
    description: 'Review the staging subscription, credit allowance, AutoPay trial and Manual Recharge terms.'
  }
};

function App() {
  return (
    <MotionConfig reducedMotion="user"><BrowserRouter>
      <ScrollToTop />
      <SiteShell />
      {!isStagingSite() && <Analytics />}
    </BrowserRouter></MotionConfig>
  );
}

function SiteShell() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const { pathname } = useLocation();
  const pageExists = publicPaths.has(pathname === '/' ? pathname : pathname.replace(/\/$/, ''));

  useEffect(() => {
    document.body.classList.toggle('overflow-hidden', pageExists && isMenuOpen);
    return () => document.body.classList.remove('overflow-hidden');
  }, [isMenuOpen, pageExists]);

  useEffect(() => {
    if (!pageExists) {
      document.title = 'Page not found | Teviq';
      return;
    }
    const seo = (creditPricingPreview() && creditPricingMetadata[pathname]) || seoByPath[pathname] || seoByPath['/'];
    const canonicalUrl = `${siteUrl}${pathname === '/' ? '/' : pathname}`;
    const setMeta = (selector, attribute, value) => {
      const element = document.head.querySelector(selector);
      if (element) element.setAttribute(attribute, value);
    };
    let canonical = document.head.querySelector('link[rel="canonical"]');

    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }

    document.title = seo.title;
    canonical.setAttribute('href', canonicalUrl);
    setMeta('meta[name="description"]', 'content', seo.description);
    setMeta('meta[property="og:title"]', 'content', seo.title);
    setMeta('meta[property="og:description"]', 'content', seo.description);
    setMeta('meta[property="og:url"]', 'content', canonicalUrl);
    setMeta('meta[name="twitter:title"]', 'content', seo.title);
    setMeta('meta[name="twitter:description"]', 'content', seo.description);
  }, [pageExists, pathname]);

  const closeMenu = () => setIsMenuOpen(false);

  if (!pageExists) {
    return (
      <main className="grid min-h-screen place-items-center bg-white px-6 text-center text-black">
        <div>
          <h1 className="text-4xl font-black">Page not found</h1>
          <p className="mt-4 text-zinc-600">The page may have moved or the address may be incorrect.</p>
          <a href="/" className="outline-button mt-8">Back to Teviq</a>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen overflow-hidden bg-white font-sans text-black">
      <Navbar isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} closeMenu={closeMenu} />
      <Routes>
        <Route path="/" element={<HomePage openFaq={openFaq} setOpenFaq={setOpenFaq} />} />
        <Route path="/product" element={<ProductPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/book-demo" element={isStagingSite()
          ? <PlaceholderPage eyebrow="STAGING" title="Demo booking unavailable" subtitle="Staging is set up for subscription checkout testing." />
          : <BookDemoPage />} />
        <Route path="/case-studies" element={<CaseStudiesPage />} />
        <Route path="/live-demo" element={isStagingSite()
          ? <PlaceholderPage eyebrow="STAGING" title="Storefront demos unavailable" subtitle="Staging is set up for subscription checkout testing." />
          : <LiveDemoPage />} />
        <Route path="/policies" element={<PoliciesPage />} />
        <Route path="/policies/:policySlug" element={<PolicyPage />} />
        <Route path="/privacy" element={<PolicyPage policySlug="privacy" />} />
        <Route path="/data-deletion" element={<DataDeletionPage />} />
        <Route path="/terms" element={<LegalPage type="terms" />} />
        <Route path="/blog" element={<PlaceholderPage eyebrow="BLOG" title="Insights for AI-led ecommerce support" subtitle="Articles, playbooks, and product thinking from Teviq are coming soon." />} />
        <Route path="/help" element={<PlaceholderPage eyebrow="HELP CENTER" title="Teviq Help Center" subtitle="Setup guides, product support, and implementation resources are coming soon." />} />
      </Routes>
      <Footer />
      {!isStagingSite() && <ChatGreetingBubble />}
    </div>
  );
}

export default App;
