import { useState } from 'react';

export function ContactSection({ gymInfo, apiBase }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredSlot, setPreferredSlot] = useState('Morning (6:00 AM – 9:00 AM)');
  const [goal, setGoal] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  async function handleInquiry(e) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const res = await fetch(`${apiBase}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email,
          interest: 'Studio Walkthrough & Free Trial',
          preferredSlot,
          goal,
        }),
      });
      const rawText = await res.text();
      let data = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(res.status === 404 ? 'Backend URL not configured (404)' : 'Invalid server response');
      }
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      setStatus({
        type: 'success',
        text: `Thanks ${data.name}! Your visit request is saved in our admin system. We'll call you soon.`,
      });
      setName('');
      setPhone('');
      setEmail('');
      setGoal('');
    } catch (err) {
      setStatus({
        type: 'error',
        text: `${err.message}. Ensure backend API is running on port 5000.`,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="contact" className="section">
      <div className="container contact-grid">
        <div>
          <span className="eyebrow">07 / Visit the Studio</span>
          <h2 className="section-heading">Start Low-Key. Train Consistently.</h2>
          <p className="section-lead">
            Drop by for an InBody assessment, meet our coaches, and test the floor during your preferred time slot.
          </p>

          <div className="info-stack">
            <div className="info-item info-item-location">
              <span>Location</span>
              <div className="location-inline">
                <span className="location-pin-chip" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </span>
                <strong>{gymInfo.address}</strong>
              </div>
            </div>
            <div className="info-item">
              <span>Operating Hours</span>
              <div>{gymInfo.hours}</div>
            </div>
            <div className="info-item">
              <span>Direct Desk</span>
              <div>
                {gymInfo.phone} • {gymInfo.email}
              </div>
            </div>
            <div className="info-item">
              <span>Instagram &amp; Meta</span>
              <div>
                <a
                  href="https://www.instagram.com/lowkeysupportfitness/"
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'var(--accent)', fontWeight: 600 }}
                >
                  @lowkeysupportfitness ↗
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="form-card">
          <h3 className="card-title" style={{ marginBottom: '0.4rem' }}>
            Request a Call Back or Free Trial
          </h3>
          <p className="card-desc" style={{ marginBottom: '1.25rem' }}>
            Every submission creates a live lead inside the LowKey Admin Dashboard.
          </p>

          <form className="form-grid" onSubmit={handleInquiry}>
            <div className="field">
              <label htmlFor="contact-name">Your Name *</label>
              <input id="contact-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Vishal Lodhi" />
            </div>

            <div className="field">
              <label htmlFor="contact-phone">Phone Number *</label>
              <input id="contact-phone" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98..." />
            </div>

            <div className="field">
              <label htmlFor="contact-email">Email</label>
              <input id="contact-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>

            <div className="field">
              <label htmlFor="contact-slot">Preferred Slot</label>
              <select id="contact-slot" value={preferredSlot} onChange={(e) => setPreferredSlot(e.target.value)}>
                <option>Morning (6:00 AM – 9:00 AM)</option>
                <option>Midday (11:00 AM – 3:00 PM)</option>
                <option>Evening (6:00 PM – 9:00 PM)</option>
              </select>
            </div>

            <div className="field full">
              <label htmlFor="contact-goal">What would you like to achieve?</label>
              <textarea
                id="contact-goal"
                rows="3"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="Tell us about your fitness level, injuries, or target..."
              />
            </div>

            <div className="field full">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Sending...' : 'Book Free Studio Visit'}
              </button>
            </div>
          </form>

          {status && <div className={`status-banner ${status.type}`}>{status.text}</div>}
        </div>
      </div>
    </section>
  );
}
