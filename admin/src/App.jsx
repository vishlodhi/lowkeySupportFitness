import { useCallback, useEffect, useState } from 'react';

const ENV_API_BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const isLocalhost =
  typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);
const WEBSITE_URL = import.meta.env.VITE_SITE_URL || (isLocalhost ? 'http://localhost:5173' : '');

async function parseJsonSafe(res) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      res.status === 404
        ? 'API route not found (404). Make sure VITE_API_URL points to your Render backend URL.'
        : text.slice(0, 120) || `Server returned status ${res.status}`,
    );
  }
}

function formatINR(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function compressImageToDataUrl(file, maxWidth = 900) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('lk_admin_token') || '');
  const [customApiUrl, setCustomApiUrl] = useState(() => localStorage.getItem('lk_api_url') || '');
  const apiBase = ENV_API_BASE || customApiUrl.trim().replace(/\/+$/, '');
  const [adminUser, setAdminUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState('overview');

  const [dashboard, setDashboard] = useState(null);
  const [members, setMembers] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [plans, setPlans] = useState([]);
  const [transformations, setTransformations] = useState([]);
  const [gymInfo, setGymInfo] = useState(null);
  const [banner, setBanner] = useState(null);
  const [memberSearch, setMemberSearch] = useState('');

  // Quick Add Forms
  const [newMember, setNewMember] = useState({
    name: '',
    email: '',
    phone: '',
    planId: 'plan_support_pro',
    billingCycle: 'monthly',
    goal: '',
  });
  const [newProgram, setNewProgram] = useState({
    title: '',
    category: 'Strength',
    level: 'All Levels',
    duration: '50 min',
    schedule: 'Mon / Wed / Fri • 7:00 AM',
    coach: 'Vishal Lodhi',
    capacity: 15,
    summary: '',
  });
  const [newTransformation, setNewTransformation] = useState({
    name: '',
    result: '',
    timeframe: '16 Weeks',
    plan: 'Support Pro',
    story: '',
    image: '',
  });

  const apiFetch = useCallback(
    async (path, options = {}) => {
      const res = await fetch(`${apiBase}${path}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(options.headers || {}),
        },
      });
      const data = await parseJsonSafe(res);
      if (res.status === 401) {
        localStorage.removeItem('lk_admin_token');
        setToken('');
        setAdminUser(null);
        throw new Error(data.error || 'Session expired');
      }
      if (!res.ok) {
        throw new Error(data.error || 'Request failed');
      }
      return data;
    },
    [apiBase, token],
  );

  const loadAll = useCallback(async () => {
    if (!token) return;
    try {
      const [meRes, dashRes, membersRes, inqRes, overRes] = await Promise.all([
        apiFetch('/api/auth/me'),
        apiFetch('/api/dashboard'),
        apiFetch('/api/members'),
        apiFetch('/api/inquiries'),
        apiFetch('/api/overview'),
      ]);
      setAdminUser(meRes.admin);
      setDashboard(dashRes);
      setMembers(membersRes);
      setInquiries(inqRes);
      setPrograms(overRes.programs || []);
      setPlans(overRes.plans || []);
      setTransformations(overRes.transformations || []);
      setGymInfo(overRes.gymInfo || null);
    } catch (err) {
      setBanner({ type: 'err', text: err.message });
    }
  }, [apiFetch, token]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError('');
    if (!apiBase && !isLocalhost) {
      setAuthError('Backend URL is missing. Enter your Render URL below or set VITE_API_URL in Vercel and redeploy.');
      return;
    }
    try {
      if (customApiUrl.trim()) {
        localStorage.setItem('lk_api_url', customApiUrl.trim().replace(/\/+$/, ''));
      }
      const res = await fetch(`${apiBase}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok) throw new Error(data.error || 'Login failed');
      localStorage.setItem('lk_admin_token', data.token);
      setToken(data.token);
      setAdminUser(data.admin);
    } catch (err) {
      setAuthError(err.message);
    }
  }

  function handleLogout() {
    localStorage.removeItem('lk_admin_token');
    setToken('');
    setAdminUser(null);
  }

  async function handleAddMember(e) {
    e.preventDefault();
    try {
      await apiFetch('/api/members', {
        method: 'POST',
        body: JSON.stringify(newMember),
      });
      setNewMember({
        name: '',
        email: '',
        phone: '',
        planId: plans[0]?.id || 'plan_support_pro',
        billingCycle: 'monthly',
        goal: '',
      });
      setBanner({ type: 'ok', text: 'Member added successfully.' });
      loadAll();
    } catch (err) {
      setBanner({ type: 'err', text: err.message });
    }
  }

  async function toggleMemberStatus(member) {
    const nextStatus = member.status === 'active' ? 'paused' : 'active';
    await apiFetch(`/api/members/${member.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    loadAll();
  }

  async function deleteMember(id) {
    await apiFetch(`/api/members/${id}`, { method: 'DELETE' });
    loadAll();
  }

  async function updateInquiryStatus(id, status) {
    await apiFetch(`/api/inquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    loadAll();
  }

  async function convertLeadToMember(inq) {
    await apiFetch('/api/members', {
      method: 'POST',
      body: JSON.stringify({
        name: inq.name,
        email: inq.email || `${inq.name.toLowerCase().replace(/\s+/g, '.')}@lowkeymember.in`,
        phone: inq.phone,
        planId: plans[1]?.id || plans[0]?.id || 'plan_support_pro',
        billingCycle: 'monthly',
        goal: inq.goal || inq.interest,
      }),
    });
    await apiFetch(`/api/inquiries/${inq.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'converted' }),
    });
    setBanner({ type: 'ok', text: `${inq.name} converted into an active gym member.` });
    loadAll();
  }

  async function deleteInquiry(id) {
    await apiFetch(`/api/inquiries/${id}`, { method: 'DELETE' });
    loadAll();
  }

  async function handleAddProgram(e) {
    e.preventDefault();
    try {
      await apiFetch('/api/programs', {
        method: 'POST',
        body: JSON.stringify(newProgram),
      });
      setNewProgram({
        title: '',
        category: 'Strength',
        level: 'All Levels',
        duration: '50 min',
        schedule: 'Mon / Wed / Fri • 7:00 AM',
        coach: 'Vishal Lodhi',
        capacity: 15,
        summary: '',
      });
      setBanner({ type: 'ok', text: 'Program added and synced to public website.' });
      loadAll();
    } catch (err) {
      setBanner({ type: 'err', text: err.message });
    }
  }

  async function deleteProgram(id) {
    await apiFetch(`/api/programs/${id}`, { method: 'DELETE' });
    loadAll();
  }

  async function handleTransformationFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setNewTransformation((prev) => ({ ...prev, image: dataUrl }));
    } catch (err) {
      setBanner({ type: 'err', text: err.message });
    }
  }

  async function handleAddTransformation(e) {
    e.preventDefault();
    try {
      await apiFetch('/api/transformations', {
        method: 'POST',
        body: JSON.stringify(newTransformation),
      });
      setNewTransformation({
        name: '',
        result: '',
        timeframe: '16 Weeks',
        plan: 'Support Pro',
        story: '',
        image: '',
      });
      setBanner({ type: 'ok', text: 'Transformation story published to website gallery.' });
      loadAll();
    } catch (err) {
      setBanner({ type: 'err', text: err.message });
    }
  }

  async function deleteTransformation(id) {
    await apiFetch(`/api/transformations/${id}`, { method: 'DELETE' });
    loadAll();
  }

  async function handleSaveGymInfo(e) {
    e.preventDefault();
    try {
      await apiFetch('/api/gym-info', {
        method: 'PUT',
        body: JSON.stringify(gymInfo),
      });
      setBanner({ type: 'ok', text: 'Studio info updated on live website.' });
      loadAll();
    } catch (err) {
      setBanner({ type: 'err', text: err.message });
    }
  }

  if (!token) {
    return (
      <div className="login-shell">
        <form className="login-card" onSubmit={handleLogin}>
          <div className="brand-row">
            <div className="brand-mark">
              <img src="/images/logo-barbell-light.jpg" alt="LowKey Support Fitness" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div>
              <div className="brand-title">LowKey Support Fitness</div>
              <div className="brand-sub">By Vishal Lodhi • Admin</div>
            </div>
          </div>

          <p className="muted" style={{ margin: 0 }}>
            Sign in to manage members, trial leads, training schedules, and studio settings.
          </p>

          {authError && <div className="alert">{authError}</div>}

          <div className="field">
            <label htmlFor="admin-email">Admin ID / Email</label>
            <input
              id="admin-email"
              type="text"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vishallodhi@lowkeyfitness.com"
            />
          </div>

          <div className="field">
            <label htmlFor="admin-pass">Password</label>
            <input
              id="admin-pass"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
            />
          </div>

          {!ENV_API_BASE && !isLocalhost && (
            <div className="field">
              <label htmlFor="admin-api-url">Backend API URL (Render)</label>
              <input
                id="admin-api-url"
                type="url"
                required
                value={customApiUrl}
                onChange={(e) => setCustomApiUrl(e.target.value)}
                placeholder="https://your-service.onrender.com"
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary">
            Sign In to Dashboard
          </button>
        </form>
      </div>
    );
  }

  const filteredMembers = members.filter((m) => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.planName.toLowerCase().includes(q)
    );
  });

  const newLeadsCount = inquiries.filter((i) => i.status === 'new').length;

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <div className="brand-row">
          <div className="brand-mark">
            <img src="/images/logo-barbell-light.jpg" alt="LowKey Support Fitness" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div>
            <div className="brand-title">LowKey Admin</div>
            <div className="brand-sub">By Vishal Lodhi</div>
          </div>
        </div>

        <nav className="side-nav">
          <button type="button" className={`side-btn ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>
            <span>Overview</span>
          </button>
          <button type="button" className={`side-btn ${tab === 'inquiries' ? 'active' : ''}`} onClick={() => setTab('inquiries')}>
            <span>Trial Leads</span>
            {newLeadsCount > 0 && <span className="pill new">{newLeadsCount}</span>}
          </button>
          <button type="button" className={`side-btn ${tab === 'members' ? 'active' : ''}`} onClick={() => setTab('members')}>
            <span>Members</span>
            <span className="mono">{members.length}</span>
          </button>
          <button type="button" className={`side-btn ${tab === 'programs' ? 'active' : ''}`} onClick={() => setTab('programs')}>
            <span>Programs</span>
            <span className="mono">{programs.length}</span>
          </button>
          <button type="button" className={`side-btn ${tab === 'transformations' ? 'active' : ''}`} onClick={() => setTab('transformations')}>
            <span>Transformations</span>
            <span className="mono">{transformations.length}</span>
          </button>
          <button type="button" className={`side-btn ${tab === 'studio' ? 'active' : ''}`} onClick={() => setTab('studio')}>
            <span>Studio & Plans</span>
          </button>
        </nav>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {WEBSITE_URL && (
            <a href={WEBSITE_URL} target="_blank" rel="noreferrer" className="btn" style={{ textDecoration: 'none' }}>
              Open Website ↗
            </a>
          )}
          <button type="button" className="btn btn-danger" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </aside>

      <main className="main-area">
        <div className="topbar">
          <div>
            <h1 className="page-title">
              {tab === 'overview' && 'Gym Operations Overview'}
              {tab === 'inquiries' && 'Trial Requests & Leads'}
              {tab === 'members' && 'Active & Paused Members'}
              {tab === 'programs' && 'Training Programs'}
              {tab === 'transformations' && 'Transformation Gallery'}
              {tab === 'studio' && 'Studio Info & Pricing'}
            </h1>
            <div className="muted">
              Signed in as {adminUser?.name || 'Admin'} ({adminUser?.role || 'Manager'})
            </div>
          </div>
          <button type="button" className="btn" onClick={loadAll}>
            Refresh Sync
          </button>
        </div>

        {banner && (
          <div className={`alert ${banner.type === 'ok' ? 'ok' : ''}`} onClick={() => setBanner(null)}>
            {banner.text}
          </div>
        )}

        {tab === 'overview' && (
          <>
            <div className="kpi-grid">
              <div className="kpi-card">
                <div className="kpi-label">Active Members</div>
                <div className="kpi-value">{dashboard?.metrics?.activeMembers ?? 0}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Est. Monthly Revenue</div>
                <div className="kpi-value">{formatINR(dashboard?.metrics?.estimatedMonthlyRevenue)}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">New Trial Leads</div>
                <div className="kpi-value">{dashboard?.metrics?.newInquiries ?? 0}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Live Programs</div>
                <div className="kpi-value">{dashboard?.metrics?.totalPrograms ?? programs.length}</div>
              </div>
            </div>

            <div className="grid-2">
              <div className="panel">
                <div className="panel-head">
                  <h2 className="panel-title">Recent Trial Leads</h2>
                  <button type="button" className="btn btn-sm" onClick={() => setTab('inquiries')}>
                    Manage All
                  </button>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Interest</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(dashboard?.recentInquiries || []).map((inq) => (
                        <tr key={inq.id}>
                          <td>
                            <strong>{inq.name}</strong>
                            <div className="mono muted">{inq.phone}</div>
                          </td>
                          <td>{inq.interest}</td>
                          <td>
                            <span className={`pill ${inq.status}`}>{inq.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="panel">
                <div className="panel-head">
                  <h2 className="panel-title">Newest Members</h2>
                  <button type="button" className="btn btn-sm" onClick={() => setTab('members')}>
                    View Roster
                  </button>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Member</th>
                        <th>Plan</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(dashboard?.recentMembers || []).map((m) => (
                        <tr key={m.id}>
                          <td>
                            <strong>{m.name}</strong>
                            <div className="mono muted">{m.goal}</div>
                          </td>
                          <td>{m.planName}</td>
                          <td>
                            <span className={`pill ${m.status}`}>{m.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}

        {tab === 'inquiries' && (
          <div className="panel">
            <div className="panel-head">
              <h2 className="panel-title">Website Trial & Callback Requests</h2>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Prospect</th>
                    <th>Interest & Slot</th>
                    <th>Goal</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.map((inq) => (
                    <tr key={inq.id}>
                      <td>
                        <strong>{inq.name}</strong>
                        <div className="mono muted">{inq.phone}</div>
                        {inq.email && <div className="mono muted">{inq.email}</div>}
                      </td>
                      <td>
                        <div>{inq.interest}</div>
                        <div className="mono muted">{inq.preferredSlot}</div>
                      </td>
                      <td className="muted">{inq.goal || '—'}</td>
                      <td>
                        <select
                          value={inq.status}
                          onChange={(e) => updateInquiryStatus(inq.id, e.target.value)}
                          style={{
                            background: 'var(--bg)',
                            color: 'var(--ink)',
                            border: '1px solid var(--border-strong)',
                            borderRadius: '8px',
                            padding: '0.35rem 0.5rem',
                          }}
                        >
                          <option value="new">new</option>
                          <option value="contacted">contacted</option>
                          <option value="converted">converted</option>
                          <option value="archived">archived</option>
                        </select>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.45rem' }}>
                          {inq.status !== 'converted' && (
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => convertLeadToMember(inq)}>
                              Convert
                            </button>
                          )}
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteInquiry(inq.id)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'members' && (
          <>
            <form className="panel" onSubmit={handleAddMember}>
              <div className="panel-head">
                <h2 className="panel-title">Register New Member</h2>
              </div>
              <div className="form-row">
                <div className="field">
                  <label>Full Name</label>
                  <input required value={newMember.name} onChange={(e) => setNewMember({ ...newMember, name: e.target.value })} />
                </div>
                <div className="field">
                  <label>Email</label>
                  <input type="email" required value={newMember.email} onChange={(e) => setNewMember({ ...newMember, email: e.target.value })} />
                </div>
                <div className="field">
                  <label>Phone</label>
                  <input required value={newMember.phone} onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })} />
                </div>
                <div className="field">
                  <label>Plan</label>
                  <select value={newMember.planId} onChange={(e) => setNewMember({ ...newMember, planId: e.target.value })}>
                    {plans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Cycle</label>
                  <select value={newMember.billingCycle} onChange={(e) => setNewMember({ ...newMember, billingCycle: e.target.value })}>
                    <option value="monthly">Monthly</option>
                    <option value="annual">Annual</option>
                  </select>
                </div>
                <div className="field">
                  <label>Goal</label>
                  <input value={newMember.goal} onChange={(e) => setNewMember({ ...newMember, goal: e.target.value })} placeholder="Strength / Fat Loss" />
                </div>
              </div>
              <div style={{ marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">
                  Add Member
                </button>
              </div>
            </form>

            <div className="panel">
              <div className="panel-head">
                <h2 className="panel-title">Member Directory</h2>
                <input
                  placeholder="Search member or plan..."
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  style={{
                    background: 'var(--bg)',
                    color: 'var(--ink)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: '10px',
                    padding: '0.5rem 0.85rem',
                  }}
                />
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Member</th>
                      <th>Plan</th>
                      <th>Joined</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMembers.map((m) => (
                      <tr key={m.id}>
                        <td>
                          <strong>{m.name}</strong>
                          <div className="mono muted">
                            {m.email} • {m.phone}
                          </div>
                        </td>
                        <td>
                          {m.planName} ({m.billingCycle})
                        </td>
                        <td className="mono muted">{m.joinedAt}</td>
                        <td>
                          <span className={`pill ${m.status}`}>{m.status}</span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.45rem' }}>
                            <button type="button" className="btn btn-sm" onClick={() => toggleMemberStatus(m)}>
                              {m.status === 'active' ? 'Pause' : 'Activate'}
                            </button>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteMember(m.id)}>
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {tab === 'programs' && (
          <>
            <form className="panel" onSubmit={handleAddProgram}>
              <div className="panel-head">
                <h2 className="panel-title">Create New Training Program</h2>
              </div>
              <div className="form-row">
                <div className="field">
                  <label>Program Title</label>
                  <input required value={newProgram.title} onChange={(e) => setNewProgram({ ...newProgram, title: e.target.value })} placeholder="e.g. Olympic Lifting Club" />
                </div>
                <div className="field">
                  <label>Category</label>
                  <select value={newProgram.category} onChange={(e) => setNewProgram({ ...newProgram, category: e.target.value })}>
                    <option>Strength</option>
                    <option>Metabolic</option>
                    <option>Mobility</option>
                    <option>Transformation</option>
                  </select>
                </div>
                <div className="field">
                  <label>Schedule</label>
                  <input value={newProgram.schedule} onChange={(e) => setNewProgram({ ...newProgram, schedule: e.target.value })} />
                </div>
                <div className="field">
                  <label>Lead Coach</label>
                  <input value={newProgram.coach} onChange={(e) => setNewProgram({ ...newProgram, coach: e.target.value })} />
                </div>
                <div className="field">
                  <label>Capacity</label>
                  <input type="number" min="4" max="40" value={newProgram.capacity} onChange={(e) => setNewProgram({ ...newProgram, capacity: Number(e.target.value) })} />
                </div>
                <div className="field">
                  <label>Summary</label>
                  <input value={newProgram.summary} onChange={(e) => setNewProgram({ ...newProgram, summary: e.target.value })} placeholder="Short class focus..." />
                </div>
              </div>
              <div style={{ marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">
                  Publish Program
                </button>
              </div>
            </form>

            <div className="panel">
              <div className="panel-head">
                <h2 className="panel-title">Active Schedule on Website</h2>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Program</th>
                      <th>Schedule</th>
                      <th>Coach</th>
                      <th>Seats</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {programs.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <strong>{p.title}</strong>
                          <div className="mono muted">{p.category} • {p.duration}</div>
                        </td>
                        <td>{p.schedule}</td>
                        <td>{p.coach}</td>
                        <td className="mono">
                          {p.enrolled}/{p.capacity}
                        </td>
                        <td>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteProgram(p.id)}>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {tab === 'transformations' && (
          <>
            <form className="panel" onSubmit={handleAddTransformation}>
              <div className="panel-head">
                <h2 className="panel-title">Upload Member Transformation</h2>
              </div>
              <div className="form-row">
                <div className="field">
                  <label>Member Name</label>
                  <input
                    required
                    value={newTransformation.name}
                    onChange={(e) => setNewTransformation({ ...newTransformation, name: e.target.value })}
                    placeholder="e.g. Vishal Lodhi"
                  />
                </div>
                <div className="field">
                  <label>Milestone / Result</label>
                  <input
                    required
                    value={newTransformation.result}
                    onChange={(e) => setNewTransformation({ ...newTransformation, result: e.target.value })}
                    placeholder="e.g. -21 kg Fat Loss"
                  />
                </div>
                <div className="field">
                  <label>Timeframe</label>
                  <input
                    value={newTransformation.timeframe}
                    onChange={(e) => setNewTransformation({ ...newTransformation, timeframe: e.target.value })}
                    placeholder="e.g. 24 Weeks"
                  />
                </div>
                <div className="field">
                  <label>Program / Plan</label>
                  <input
                    value={newTransformation.plan}
                    onChange={(e) => setNewTransformation({ ...newTransformation, plan: e.target.value })}
                    placeholder="Support Pro"
                  />
                </div>
                <div className="field">
                  <label>Upload Photo (Phone / PC)</label>
                  <input type="file" accept="image/*" onChange={handleTransformationFile} />
                </div>
                <div className="field">
                  <label>Or Photo URL</label>
                  <input
                    value={newTransformation.image}
                    onChange={(e) => setNewTransformation({ ...newTransformation, image: e.target.value })}
                    placeholder="https://... or auto-filled from upload"
                  />
                </div>
              </div>
              <div className="field" style={{ marginTop: '0.85rem' }}>
                <label>Transformation Story</label>
                <input
                  value={newTransformation.story}
                  onChange={(e) => setNewTransformation({ ...newTransformation, story: e.target.value })}
                  placeholder="How they achieved this milestone..."
                />
              </div>
              {newTransformation.image && (
                <div style={{ marginTop: '0.85rem' }}>
                  <img
                    src={newTransformation.image}
                    alt="Preview"
                    style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '12px', border: '1px solid var(--border)' }}
                  />
                </div>
              )}
              <div style={{ marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">
                  Publish to Gallery
                </button>
              </div>
            </form>

            <div className="panel">
              <div className="panel-head">
                <h2 className="panel-title">Live Transformation Gallery</h2>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Photo</th>
                      <th>Member</th>
                      <th>Milestone</th>
                      <th>Story</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transformations.map((item) => (
                      <tr key={item.id}>
                        <td>
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '10px' }}
                            />
                          ) : (
                            <span className="mono muted">No photo</span>
                          )}
                        </td>
                        <td>
                          <strong>{item.name}</strong>
                          <div className="mono muted">{item.plan}</div>
                        </td>
                        <td>
                          <span className="pill active">{item.result}</span>
                          <div className="mono muted">{item.timeframe}</div>
                        </td>
                        <td className="muted">{item.story || '—'}</td>
                        <td>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteTransformation(item.id)}>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {tab === 'studio' && gymInfo && (
          <div className="grid-2">
            <form className="panel" onSubmit={handleSaveGymInfo}>
              <div className="panel-head">
                <h2 className="panel-title">Studio Details</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div className="field">
                  <label>Gym Name</label>
                  <input value={gymInfo.name} onChange={(e) => setGymInfo({ ...gymInfo, name: e.target.value })} />
                </div>
                <div className="field">
                  <label>Tagline</label>
                  <input value={gymInfo.tagline} onChange={(e) => setGymInfo({ ...gymInfo, tagline: e.target.value })} />
                </div>
                <div className="field">
                  <label>Address</label>
                  <input value={gymInfo.address} onChange={(e) => setGymInfo({ ...gymInfo, address: e.target.value })} />
                </div>
                <div className="field">
                  <label>Operating Hours</label>
                  <input value={gymInfo.hours} onChange={(e) => setGymInfo({ ...gymInfo, hours: e.target.value })} />
                </div>
                <div className="field">
                  <label>Phone</label>
                  <input value={gymInfo.phone} onChange={(e) => setGymInfo({ ...gymInfo, phone: e.target.value })} />
                </div>
                <button type="submit" className="btn btn-primary">
                  Save Studio Settings
                </button>
              </div>
            </form>

            <div className="panel">
              <div className="panel-head">
                <h2 className="panel-title">Membership Tiers</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    style={{
                      padding: '1rem',
                      borderRadius: '12px',
                      border: '1px solid var(--border)',
                      background: 'var(--bg)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong>{plan.name}</strong>
                      <span className="mono" style={{ color: 'var(--accent)' }}>
                        {formatINR(plan.monthlyPrice)}/mo • {formatINR(plan.annualPrice)}/yr
                      </span>
                    </div>
                    <div className="muted" style={{ marginTop: '0.35rem' }}>
                      {plan.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
