import { useCallback, useEffect, useState } from 'react';
import { InquiriesTab } from './components/InquiriesTab';
import { LoginView } from './components/LoginView';
import { MembersTab } from './components/MembersTab';
import { OverviewTab } from './components/OverviewTab';
import { ProgramsTab } from './components/ProgramsTab';
import { Sidebar } from './components/Sidebar';
import { StudioTab } from './components/StudioTab';
import { TransformationsTab } from './components/TransformationsTab';
import { ADMIN_TABS } from './data/adminDefaults';
import { apiRequest, ENV_API_BASE, IS_LOCALHOST } from './utils/apiClient';
import { parseJsonSafe } from './utils/formatters';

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

  const handleUnauthorized = useCallback(() => {
    localStorage.removeItem('lk_admin_token');
    setToken('');
    setAdminUser(null);
  }, []);

  const apiFetch = useCallback(
    (path, options = {}) => apiRequest(apiBase, token, path, options, handleUnauthorized),
    [apiBase, token, handleUnauthorized],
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

  async function runAction(fn, successMessage = '') {
    try {
      await fn();
      if (successMessage) setBanner({ type: 'ok', text: successMessage });
      await loadAll();
      return true;
    } catch (err) {
      setBanner({ type: 'err', text: err.message });
      return false;
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError('');
    if (!apiBase && !IS_LOCALHOST) {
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
    handleUnauthorized();
  }

  function handleSaveGymInfo(e) {
    e.preventDefault();
    return runAction(
      () => apiFetch('/api/gym-info', { method: 'PUT', body: JSON.stringify(gymInfo) }),
      'Studio info updated on live website.',
    );
  }

  if (!token) {
    return (
      <LoginView
        email={email}
        password={password}
        customApiUrl={customApiUrl}
        authError={authError}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        onCustomApiUrlChange={setCustomApiUrl}
        onSubmit={handleLogin}
      />
    );
  }

  const activeTabMeta = ADMIN_TABS.find((item) => item.id === tab) || ADMIN_TABS[0];
  const counts = {
    newLeads: inquiries.filter((i) => i.status === 'new').length,
    members: members.length,
    programs: programs.length,
    transformations: transformations.length,
  };

  return (
    <div className="admin-shell">
      <Sidebar activeTab={tab} onSelectTab={setTab} counts={counts} onLogout={handleLogout} />

      <main className="main-area">
        <div className="topbar">
          <div>
            <h1 className="page-title">{activeTabMeta.title}</h1>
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
          <OverviewTab dashboard={dashboard} programsCount={programs.length} onNavigateTab={setTab} />
        )}

        {tab === 'inquiries' && (
          <InquiriesTab
            inquiries={inquiries}
            onUpdateStatus={(id, status) =>
              runAction(() => apiFetch(`/api/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }))
            }
            onConvert={(inq) =>
              runAction(async () => {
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
              }, `${inq.name} converted into an active gym member.`)
            }
            onDelete={(id) => runAction(() => apiFetch(`/api/inquiries/${id}`, { method: 'DELETE' }))}
          />
        )}

        {tab === 'members' && (
          <MembersTab
            members={members}
            plans={plans}
            onAddMember={(payload) =>
              runAction(() => apiFetch('/api/members', { method: 'POST', body: JSON.stringify(payload) }), 'Member added successfully.')
            }
            onToggleStatus={(member) =>
              runAction(() =>
                apiFetch(`/api/members/${member.id}`, {
                  method: 'PATCH',
                  body: JSON.stringify({ status: member.status === 'active' ? 'paused' : 'active' }),
                }),
              )
            }
            onDeleteMember={(id) => runAction(() => apiFetch(`/api/members/${id}`, { method: 'DELETE' }))}
          />
        )}

        {tab === 'programs' && (
          <ProgramsTab
            programs={programs}
            onAddProgram={(payload) =>
              runAction(
                () => apiFetch('/api/programs', { method: 'POST', body: JSON.stringify(payload) }),
                'Program added and synced to public website.',
              )
            }
            onDeleteProgram={(id) => runAction(() => apiFetch(`/api/programs/${id}`, { method: 'DELETE' }))}
          />
        )}

        {tab === 'transformations' && (
          <TransformationsTab
            transformations={transformations}
            onAddTransformation={(payload) =>
              runAction(
                () => apiFetch('/api/transformations', { method: 'POST', body: JSON.stringify(payload) }),
                'Transformation story published to website gallery.',
              )
            }
            onDeleteTransformation={(id) =>
              runAction(() => apiFetch(`/api/transformations/${id}`, { method: 'DELETE' }))
            }
            onError={(text) => setBanner({ type: 'err', text })}
          />
        )}

        {tab === 'studio' && (
          <StudioTab
            gymInfo={gymInfo}
            plans={plans}
            onChangeGymInfo={setGymInfo}
            onSaveGymInfo={handleSaveGymInfo}
          />
        )}
      </main>
    </div>
  );
}
