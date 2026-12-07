function getInitials(name) {
  return String(name || 'LK')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function TrainersSection({ trainers }) {
  return (
    <section id="coaches" className="section">
      <div className="container">
        <div className="section-top">
          <div>
            <span className="eyebrow">04 / Coaching Team</span>
            <h2 className="section-heading">Coaches Who Watch Every Rep</h2>
            <p className="section-lead">
              Every coach at our Alambagh, Lucknow studio holds recognized strength or nutrition credentials and stays hands-on during sessions.
            </p>
          </div>
        </div>

        <div className="cards-grid-4">
          {trainers.map((trainer) => (
            <article key={trainer.id} className="card coach-card">
              <div className="coach-photo-wrap">
                {trainer.photo ? (
                  <img src={trainer.photo} alt={trainer.name} className="coach-photo-img" loading="lazy" />
                ) : (
                  <div className="coach-photo-fallback">{getInitials(trainer.name)}</div>
                )}
                <span className="badge coach-exp-badge">{trainer.experience}</span>
              </div>

              <div>
                <h3 className="card-title">{trainer.name}</h3>
                <div className="mono-muted" style={{ color: 'var(--accent)', marginTop: '0.25rem' }}>
                  {trainer.specialty}
                </div>
              </div>

              <p className="card-desc">{trainer.bio}</p>

              <div className="mono-muted" style={{ marginTop: 'auto' }}>
                {trainer.certifications}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
