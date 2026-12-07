import { useMemo, useState } from 'react';

export function ProgramsSection({ programs, onBookProgram }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(programs.map((p) => p.category)));
    return ['All', ...unique];
  }, [programs]);

  const visiblePrograms = useMemo(() => {
    if (selectedCategory === 'All') return programs;
    return programs.filter((p) => p.category === selectedCategory);
  }, [programs, selectedCategory]);

  return (
    <section id="programs" className="section">
      <div className="container">
        <div className="section-top">
          <div>
            <span className="eyebrow">01 / Structured Training</span>
            <h2 className="section-heading">Programs Built for Real Progression</h2>
            <p className="section-lead">
              Small-group sessions capped for individual coaching cues—every movement scaled to your experience.
            </p>
          </div>

          <div className="chip-row" role="tablist" aria-label="Program category filter">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="cards-grid-2">
          {visiblePrograms.map((program) => {
            const pct = Math.min(100, Math.round(((program.enrolled || 0) / (program.capacity || 1)) * 100));
            return (
              <article key={program.id} className="card">
                <div className="card-meta-row">
                  <span className="badge">{program.category}</span>
                  <span className="mono-muted">
                    {program.duration} • {program.level}
                  </span>
                </div>

                <div>
                  <h3 className="card-title">{program.title}</h3>
                  <p className="card-desc">{program.summary}</p>
                </div>

                <div className="mono-muted">
                  <div>Schedule: {program.schedule}</div>
                  <div>Lead Coach: {program.coach}</div>
                </div>

                <div className="capacity-wrap">
                  <div className="card-meta-row">
                    <span className="mono-muted">
                      Batch Seats: {program.enrolled}/{program.capacity} filled
                    </span>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ padding: '0.45rem 0.95rem', fontSize: '0.82rem' }}
                      onClick={() => onBookProgram(program.title)}
                    >
                      Try Class
                    </button>
                  </div>
                  <div className="capacity-bar">
                    <div className="capacity-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
