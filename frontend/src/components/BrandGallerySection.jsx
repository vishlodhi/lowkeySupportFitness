const BRAND_ARTWORKS = [
  {
    src: '/images/logo-barbell-light.jpg',
    title: 'Primary Barbell Crest',
    tag: 'Official Header Logo',
    caption: 'Clean white-ground barbell emblem used across the navbar & admin portal.',
  },
  {
    src: '/images/logo-support-hand.jpg',
    title: 'Support Hand Emblem',
    tag: 'Community Mark',
    caption: 'Represents coach-backed accountability and injury-safe guidance.',
  },
  {
    src: '/images/studio-team-sketch.jpg',
    title: 'Studio Culture',
    tag: 'Alambagh Floor',
    caption: 'Small-group mobility, strength, and posture coaching in every batch.',
  },
  {
    src: '/images/logo-barbell-gray.jpg',
    title: 'Monochrome Studio Seal',
    tag: 'Apparel & Print',
    caption: 'High-contrast gym badge for merchandise, passes, and wall murals.',
  },
];

export function BrandGallerySection() {
  return (
    <section id="gallery" className="section">
      <div className="container">
        <div className="section-top">
          <div>
            <span className="eyebrow">04.5 / Brand Identity & Studio Art</span>
            <h2 className="section-heading">Built Around Real Support</h2>
            <p className="section-lead">
              Custom LowKey Support Fitness crests and studio sketches curated for Alambagh, Lucknow.
            </p>
          </div>
        </div>

        <div className="cards-grid-4">
          {BRAND_ARTWORKS.map((art) => (
            <article key={art.src} className="card artwork-card">
              <div className="artwork-thumb">
                <img src={art.src} alt={art.title} loading="lazy" />
              </div>
              <div className="card-meta-row">
                <span className="badge">{art.tag}</span>
              </div>
              <div>
                <h3 className="card-title" style={{ fontSize: '1.1rem' }}>
                  {art.title}
                </h3>
                <p className="card-desc" style={{ marginTop: '0.35rem' }}>
                  {art.caption}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
