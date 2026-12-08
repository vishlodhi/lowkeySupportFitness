const ADMIN_URL = import.meta.env.VITE_ADMIN_URL || 'https://admin-roan-nu-94.vercel.app/';

export function Footer({ gymInfo }) {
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
          <a href="https://www.instagram.com/lowkeysupportfitness/" target="_blank" rel="noreferrer">
            Instagram ↗
          </a>
          <a href={ADMIN_URL} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)', fontWeight: 600 }}>
            Admin Portal ↗
          </a>
        </div>
      </div>
    </footer>
  );
}
