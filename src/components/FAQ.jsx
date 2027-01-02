import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FiArrowUpRight, FiMinus, FiPlus } from 'react-icons/fi';
import { faqs } from '../data/content';
import { pricingFaqs } from '../data/workspacePricing';
import { Link } from '../lib/router';
import Reveal from './experience/Reveal';
import { SectionIntro } from './experience/ExperienceSections';

const groups = [
  { label: 'Product & setup', questions: faqs.filter(item => !pricingFaqs.includes(item)) },
  { label: 'Pricing & billing', questions: pricingFaqs },
];

export default function FAQ({ openFaq, setOpenFaq }) {
  const reduceMotion = useReducedMotion();
  const [group, setGroup] = useState(0);
  return (
    <section id="faq" className="experience-section faq-section">
      <div className="container-shell faq-layout">
        <div>
          <SectionIntro label="FAQ" title={<>Frequently asked<br /><em>questions.</em></>} />
          <div className="faq-groups" role="group" aria-label="Question topic">
            {groups.map(({ label }, index) => (
              <button key={label} type="button" aria-pressed={group === index}
                onClick={() => { setGroup(index); setOpenFaq(0); }}>
                {label}
              </button>
            ))}
          </div>
          <Link to="/book-demo" className="button-text faq-contact">Talk to our team <FiArrowUpRight /></Link>
        </div>
        <Reveal className="new-faq-list">
          {groups[group].questions.map(({ question, answer }, index) => {
            const open = openFaq === index;
            return (
              <div key={question} className={`new-faq-item ${open ? 'is-open' : ''}`}>
                <h3>
                  <button type="button" aria-expanded={open} aria-controls={open ? `faq-answer-${index}` : undefined}
                    id={`faq-question-${index}`} onClick={() => setOpenFaq(open ? -1 : index)}>
                    <span className="faq-index">{String(index + 1).padStart(2, '0')}</span>
                    <span>{question}</span>
                    {open ? <FiMinus /> : <FiPlus />}
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div id={`faq-answer-${index}`} role="region" aria-labelledby={`faq-question-${index}`}
                      initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }} transition={{ duration: reduceMotion ? 0 : .3 }} className="faq-answer">
                      <p>{answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
