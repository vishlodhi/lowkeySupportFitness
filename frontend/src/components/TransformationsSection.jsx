export function TransformationsSection({ transformations = [], onOpenTrial }) {
  if (!transformations.length) return null;

  return (
    <section id="transformations" className="section">
      <div className="container">
        <div className="section-top">
          <div>
            <span className="eyebrow">04.8 / Transformation Gallery</span>
            <h2 className="section-heading">Real Progress & Transformations</h2>
            <p className="section-lead">
              Documented fat-loss, strength, and conditioning milestones from our Alambagh studio—upload new stories anytime from the Admin Portal.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onOpenTrial('Transformation Program Consultation')}
          >
            Start Your Transformation
          </button>
        </div>

        <div className="cards-grid-3">
          {transformations.map((item, idx) => (
            <article key={item.id || idx} className="card transformation-card">
              <div className="transformation-photo-wrap">
                {item.image ? (
                  <img src={item.image} alt={`${item.name} transformation`} className="transformation-photo-img" loading="lazy" />
                ) : (
                  <div className="coach-photo-fallback">{item.result}</div>
                )}
                <span className="badge transformation-result-badge">{item.result}</span>
              </div>

              <div className="card-meta-row">
                <h3 className="card-title">{item.name}</h3>
                <span className="mono-muted">{item.timeframe}</span>
              </div>

              <div className="mono-muted" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                {item.plan}
              </div>

              {item.story && <p className="card-desc">{item.story}</p>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
