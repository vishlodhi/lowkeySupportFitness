import { useState } from 'react';

export function TrialFormModal({ context, apiBase, onClose }) {
  const isPlanSignup = Boolean(context?.plan);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredSlot, setPreferredSlot] = useState('Morning (6:00 AM – 9:00 AM)');
  const [goal, setGoal] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  if (!context) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const endpoint = isPlanSignup ? `${apiBase}/api/members/join` : `${apiBase}/api/inquiries`;
      const payload = isPlanSignup
        ? {
            name,
            email,
            phone,
            planId: context.plan.id,
            billingCycle: context.billingCycle || 'monthly',
            goal: goal || `${context.plan.name} Membership`,
          }
        : {
            name,
            email,
            phone,
            interest: context.interest || '7-Day Free Trial',
            preferredSlot,
            goal,
          };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const rawText = await res.text();
      let data = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(res.status === 404 ? 'Backend URL not configured (404)' : 'Invalid server response');
      }
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit request');
      }

      setStatus({
        type: 'success',
        text: isPlanSignup
          ? `Welcome to LowKey Support Fitness, ${data.name}! Your ${data.planName} onboarding is logged.`
          : `Trial request received for ${data.name}. Our coach team will confirm your slot shortly.`,
      });
      setName('');
      setEmail('');
      setPhone('');
      setGoal('');
    } catch (err) {
      setStatus({
        type: 'error',
        text: `${err.message}. Make sure the backend server is running on port 5000.`,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="card-meta-row" style={{ marginBottom: '1rem' }}>
          <span className="badge">
            {isPlanSignup ? `Join ${context.plan.name} (${context.billingCycle})` : context.interest}
          </span>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <h3 className="card-title" style={{ marginBottom: '0.35rem' }}>
          {isPlanSignup ? 'Complete Membership Registration' : 'Book Your Free Coaching Session'}
        </h3>
        <p className="card-desc" style={{ marginBottom: '1.25rem' }}>
          Takes 20 seconds—your request goes straight to our front-desk & admin portal.
        </p>

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field full">
            <label htmlFor="modal-name">Full Name *</label>
            <input id="modal-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Vishal Lodhi" />
          </div>

          <div className="field">
            <label htmlFor="modal-phone">Phone / WhatsApp *</label>
            <input id="modal-phone" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98..." />
          </div>

          <div className="field">
            <label htmlFor="modal-email">Email {isPlanSignup ? '*' : '(Optional)'}</label>
            <input
              id="modal-email"
              type="email"
              required={isPlanSignup}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          {!isPlanSignup && (
            <div className="field full">
              <label htmlFor="modal-slot">Preferred Session Window</label>
              <select id="modal-slot" value={preferredSlot} onChange={(e) => setPreferredSlot(e.target.value)}>
                <option>Morning (6:00 AM – 9:00 AM)</option>
                <option>Midday (11:00 AM – 3:00 PM)</option>
                <option>Evening (6:00 PM – 9:00 PM)</option>
                <option>Weekend Trial</option>
              </select>
            </div>
          )}

          <div className="field full">
            <label htmlFor="modal-goal">Primary Fitness Goal</label>
            <input
              id="modal-goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Fat loss, strength, mobility, beginner coaching..."
            />
          </div>

          <div className="field full">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : isPlanSignup ? 'Confirm Membership' : 'Reserve Free Pass'}
            </button>
          </div>
        </form>

        {status && <div className={`status-banner ${status.type}`}>{status.text}</div>}
      </div>
    </div>
  );
}
