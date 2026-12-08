export function Navbar({ gymName, onOpenTrial }) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#top" className="brand">
          <span className="brand-mark brand-mark-img">
            <img src="/images/logo-barbell-light.jpg" alt="LowKey Support Fitness Logo" />
          </span>
          <span>
            <span className="brand-name">{gymName}</span>
            <span className="brand-sub">By Vishal Lodhi</span>
          </span>
        </a>

        <nav className="nav-links" aria-label="Primary">
          <a href="#programs">Programs</a>
          <a href="#calculator">Macro Lab</a>
          <a href="#plans">Memberships</a>
          <a href="#coaches">Coaches</a>
          <a href="#transformations">Transformations</a>
          <a href="#instagram">Instagram</a>
          <a href="#contact">Visit</a>
        </nav>

        <div className="nav-actions">
          <button type="button" className="btn btn-primary btn-nav" onClick={() => onOpenTrial('7-Day Free Trial')}>
            Book Free Trial
          </button>
        </div>
      </div>
    </header>
  );
}
