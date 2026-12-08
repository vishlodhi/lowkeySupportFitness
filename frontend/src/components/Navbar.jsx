import { useEffect, useRef, useState } from 'react';

const NAV_ITEMS = [
  { href: '#programs', label: 'Programs', code: '01' },
  { href: '#calculator', label: 'Macro Lab', code: '02' },
  { href: '#plans', label: 'Memberships', code: '03' },
  { href: '#coaches', label: 'Coaches', code: '04' },
  { href: '#transformations', label: 'Transformations', code: '04.8' },
  { href: '#instagram', label: 'Instagram Live', code: '05' },
  { href: '#contact', label: 'Visit Studio', code: '07' },
];

export function Navbar({ gymName, onOpenTrial }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;

    function handleKeyDown(e) {
      if (e.key === 'Escape') setMenuOpen(false);
    }

    function handlePointerDown(e) {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [menuOpen]);

  return (
    <header className="navbar" ref={headerRef}>
      <div className="container navbar-inner">
        <a href="#top" className="brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark brand-mark-img">
            <img src="/images/logo-barbell-light.jpg" alt="LowKey Support Fitness Logo" />
          </span>
          <span>
            <span className="brand-name">{gymName}</span>
            <span className="brand-sub">By Vishal Lodhi</span>
          </span>
        </a>

        <nav className="nav-links" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="btn btn-primary btn-nav"
            onClick={() => {
              setMenuOpen(false);
              onOpenTrial('7-Day Free Trial');
            }}
          >
            Book Free Trial
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              {menuOpen ? (
                <>
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </>
              ) : (
                <>
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-nav-menu" className="mobile-menu-panel" aria-label="Mobile sections">
          <div className="container mobile-menu-links">
            <div className="mobile-menu-header">
              <span>Quick Jump</span>
              <span>Alambagh, Lucknow</span>
            </div>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="mobile-menu-link"
                onClick={() => setMenuOpen(false)}
              >
                <span className="mobile-menu-link-left">
                  <span className="mobile-menu-code">{item.code}</span>
                  <span>{item.label}</span>
                </span>
                <span className="mobile-menu-arrow" aria-hidden="true">→</span>
              </a>
            ))}
            <a
              href="https://www.instagram.com/lowkeysupportfitness/"
              target="_blank"
              rel="noreferrer"
              className="mobile-menu-link mobile-menu-link-accent"
              onClick={() => setMenuOpen(false)}
            >
              <span className="mobile-menu-link-left">
                <span className="mobile-menu-ig-dot" aria-hidden="true" />
                <span>Follow @lowkeysupportfitness</span>
              </span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
