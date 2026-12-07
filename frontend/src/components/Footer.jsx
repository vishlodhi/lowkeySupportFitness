const isLocalhost =
  typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);

function getAdminUrl() {
  if (import.meta.env.VITE_ADMIN_URL) return import.meta.env.VITE_ADMIN_URL;
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem('lk_admin_url');
    if (saved) return saved;
  }
  return isLocalhost ? 'http://localhost:5174' : '';
}

export function Footer({ gymInfo }) {
  const adminUrl = getAdminUrl();

  function handleAdminClick(e) {
    if (adminUrl) return;
    e.preventDefault();
    const entered = window.prompt('Enter your live Admin Portal URL (https://...):');
    if (entered && entered.trim()) {
      const cleaned = entered.trim();
      window.localStorage.setItem('lk_admin_url', cleaned);
      window.open(cleaned, '_blank', 'noopener,noreferrer');
    }
  }

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong style={{ color: 'var(--ink)' }}>{gymInfo.name}</strong> • By Vishal Lodhi — {gymInfo.tagline}
        </div>
        <div className="footer-links">
          <a href="#programs">Programs</a>
          <a href="#plans">Memberships</a>
          <a href="#coaches">Coaches</a>
          <a
            href={adminUrl || '#admin-portal'}
            target={adminUrl ? '_blank' : undefined}
            rel={adminUrl ? 'noreferrer' : undefined}
            onClick={handleAdminClick}
            style={{ color: 'var(--accent)', fontWeight: 600 }}
          >
            Admin Portal ↗
          </a>
        </div>
      </div>
    </footer>
  );
}
