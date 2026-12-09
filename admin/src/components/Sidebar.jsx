import { ADMIN_TABS } from '../data/adminDefaults';
import { WEBSITE_URL } from '../utils/apiClient';

export function Sidebar({
  activeTab,
  onSelectTab,
  counts,
  onLogout,
}) {
  return (
    <aside className="sidebar">
      <div className="brand-row">
        <div className="brand-mark">
          <img
            src="/images/logo-barbell-light.jpg"
            alt="LowKey Support Fitness"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
        <div>
          <div className="brand-title">LowKey Admin</div>
          <div className="brand-sub">By Vishal Lodhi</div>
        </div>
      </div>

      <nav className="side-nav">
        {ADMIN_TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`side-btn ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => onSelectTab(item.id)}
          >
            <span>{item.label}</span>
            {item.id === 'inquiries' && counts.newLeads > 0 && (
              <span className="pill new">{counts.newLeads}</span>
            )}
            {item.id === 'members' && <span className="mono">{counts.members}</span>}
            {item.id === 'programs' && <span className="mono">{counts.programs}</span>}
            {item.id === 'transformations' && (
              <span className="mono">{counts.transformations}</span>
            )}
          </button>
        ))}
      </nav>

      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        {WEBSITE_URL && (
          <a href={WEBSITE_URL} target="_blank" rel="noreferrer" className="btn" style={{ textDecoration: 'none' }}>
            Open Website ↗
          </a>
        )}
        <button type="button" className="btn btn-danger" onClick={onLogout}>
          Sign Out
        </button>
      </div>
    </aside>
  );
}
