export function Hero({ stats, onOpenTrial }) {
  return (
    <section id="top" className="hero">
      <div className="container hero-grid">
        <div>
          <div className="hero-location-badge">
            <span className="location-pin-chip" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
            </span>
            <span className="location-text-group">
              <span className="location-city">Alambagh, Lucknow</span>
              <span className="location-divider" aria-hidden="true" />
              <span className="location-studio-tag">Calibrated Strength Studio</span>
            </span>
          </div>
          <h1 className="hero-title">
            Quiet Strength. <span>Unshakable</span> Support.
          </h1>
          <p className="hero-copy">
            LowKey Support Fitness by Vishal Lodhi is built for lifters and beginners who want real coaching,
            measurable strength blocks, and sustainable nutrition—without overcrowded floors or noisy gimmicks.
          </p>

          <div className="hero-cta-row">
            <button type="button" className="btn btn-primary" onClick={() => onOpenTrial('7-Day Free Trial')}>
              Claim 7-Day Free Pass
            </button>
            <a href="#plans" className="btn btn-ghost">
              Explore Memberships
            </a>
          </div>

          <div className="hero-stats">
            <div>
              <div className="stat-value">18 Max</div>
              <div className="stat-label">Cap per coached batch</div>
            </div>
            <div>
              <div className="stat-value">{stats?.coachesCount || 4} Coaches</div>
              <div className="stat-label">Certified strength & nutrition</div>
            </div>
            <div>
              <div className="stat-value">100%</div>
              <div className="stat-label">Form-first onboarding screen</div>
            </div>
          </div>
        </div>

        <aside className="hero-panel">
          <div className="hero-panel-header">
            <span className="badge">LowKey Support Studio</span>
            <span className="mono-muted">05:30 AM – 10:30 PM</span>
          </div>

          <div className="hero-artwork-frame">
            <img
              src="/images/studio-team-sketch.jpg"
              alt="LowKey Support Fitness coaching and athletes training together"
              className="hero-artwork-img"
            />
          </div>

          <div className="hero-pillars">
            <div className="pillar-card">
              <strong>InBody + Mobility</strong>
              <span>Baseline scan & joint range audit on Day 1</span>
            </div>
            <div className="pillar-card">
              <strong>8-Week Blocks</strong>
              <span>Tracked barbell & conditioning progression</span>
            </div>
            <div className="pillar-card">
              <strong>Indian Macro Plans</strong>
              <span>Practical protein targets with home food</span>
            </div>
            <div className="pillar-card">
              <strong>Recovery Zone</strong>
              <span>Steam, foam-roll turf & percussion stations</span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
