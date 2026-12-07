import { useState } from 'react';
import { FAQS, TESTIMONIALS } from '../data/fallbackData';

export function TestimonialsAndFaq() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <>
      <section className="section">
        <div className="container">
          <div className="section-top">
            <div>
              <span className="eyebrow">05 / Member Proof</span>
              <h2 className="section-heading">Results Without the Hype</h2>
              <p className="section-lead">
                Consistent programming, measurable milestones, and coaches who check in when life gets busy.
              </p>
            </div>
          </div>

          <div className="cards-grid-3">
            {TESTIMONIALS.map((item) => (
              <article key={item.name} className="card">
                <div className="card-meta-row">
                  <span className="badge">{item.plan}</span>
                  <span className="mono-muted">{item.result}</span>
                </div>
                <p className="card-desc" style={{ color: 'var(--ink)' }}>
                  “{item.quote}”
                </p>
                <strong style={{ marginTop: 'auto', fontSize: '0.95rem' }}>— {item.name}</strong>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-top">
            <div>
              <span className="eyebrow">06 / Questions</span>
              <h2 className="section-heading">Before Your First Session</h2>
            </div>
          </div>

          <div className="faq-list">
            {FAQS.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={faq.q} className="faq-item">
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  >
                    <span>{faq.q}</span>
                    <span className="mono-muted" style={{ color: 'var(--accent)', fontSize: '1.1rem' }}>
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {isOpen && <div className="faq-answer">{faq.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
