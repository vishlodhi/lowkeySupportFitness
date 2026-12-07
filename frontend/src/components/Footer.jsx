export function Footer({ gymInfo }) {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong style={{ color: 'var(--ink)' }}>{gymInfo.name}</strong> • By Vishal Lodhi — {gymInfo.tagline}
        </div>
        <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
          <a href="#programs">Programs</a>
          <a href="#plans">Memberships</a>
          <a href="#coaches">Coaches</a>
          <a href="http://localhost:5174" target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>
            Admin Portal ↗
          </a>
        </div>
      </div>
    </footer>
  );
}
