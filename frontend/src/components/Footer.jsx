const isLocalhost =
  typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);

const ADMIN_URL = import.meta.env.VITE_ADMIN_URL || (isLocalhost ? 'http://localhost:5174' : '');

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
          {ADMIN_URL && (
            <a href={ADMIN_URL} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              Admin Portal ↗
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
