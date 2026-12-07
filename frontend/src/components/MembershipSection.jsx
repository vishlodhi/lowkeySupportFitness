import { useState } from 'react';

function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function MembershipSection({ plans, onSelectPlan }) {
  const [billing, setBilling] = useState('monthly');

  return (
    <section id="plans" className="section">
      <div className="container">
        <div className="section-top">
          <div>
            <span className="eyebrow">03 / Transparent Memberships</span>
            <h2 className="section-heading">Simple Plans. Zero Hidden Fees.</h2>
            <p className="section-lead">
              No lock-in pressure. Start with a 7-day trial or pick the coaching tier that fits your schedule.
            </p>
          </div>

          <div className="billing-toggle" role="group" aria-label="Billing frequency">
            <button
              type="button"
              className={billing === 'monthly' ? 'active' : ''}
              onClick={() => setBilling('monthly')}
            >
              Monthly
            </button>
            <button
              type="button"
              className={billing === 'annual' ? 'active' : ''}
              onClick={() => setBilling('annual')}
            >
              Annual (Save ~25%)
            </button>
          </div>
        </div>

        <div className="cards-grid-3">
          {plans.map((plan) => {
            const price = billing === 'annual' ? plan.annualPrice : plan.monthlyPrice;
            return (
              <article key={plan.id} className={`card ${plan.popular ? 'card-popular' : ''}`}>
                <div className="card-meta-row">
                  <span className="badge">{plan.badge}</span>
                </div>

                <div>
                  <h3 className="card-title">{plan.name}</h3>
                  <p className="card-desc">{plan.description}</p>
                </div>

                <div className="price-row">
                  <span className="price-amount">{formatINR(price)}</span>
                  <span className="mono-muted">/ {billing === 'annual' ? 'year' : 'month'}</span>
                </div>

                <ul className="feature-list">
                  {(plan.features || []).map((feat) => (
                    <li key={feat}>
                      <span className="feature-check">✓</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div style={{ marginTop: 'auto', paddingTop: '0.75rem' }}>
                  <button
                    type="button"
                    className={`btn ${plan.popular ? 'btn-primary' : 'btn-ghost'}`}
                    style={{ width: '100%' }}
                    onClick={() => onSelectPlan(plan, billing)}
                  >
                    Join {plan.name}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
