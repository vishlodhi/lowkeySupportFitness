import { useState } from 'react';
import { createDefaultMember } from '../data/adminDefaults';

export function MembersTab({
  members,
  plans,
  onAddMember,
  onToggleStatus,
  onDeleteMember,
}) {
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(() => createDefaultMember(plans[0]?.id || 'plan_support_pro'));

  const filteredMembers = members.filter((m) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.planName.toLowerCase().includes(q)
    );
  });

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await onAddMember(form);
    if (ok) {
      setForm(createDefaultMember(plans[0]?.id || 'plan_support_pro'));
    }
  }

  return (
    <>
      <form className="panel" onSubmit={handleSubmit}>
        <div className="panel-head">
          <h2 className="panel-title">Register New Member</h2>
        </div>
        <div className="form-row">
          <div className="field">
            <label>Full Name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="field">
            <label>Email</label>
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="field">
            <label>Phone</label>
            <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="field">
            <label>Plan</label>
            <select value={form.planId} onChange={(e) => setForm({ ...form, planId: e.target.value })}>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Cycle</label>
            <select value={form.billingCycle} onChange={(e) => setForm({ ...form, billingCycle: e.target.value })}>
              <option value="monthly">Monthly</option>
              <option value="annual">Annual</option>
            </select>
          </div>
          <div className="field">
            <label>Goal</label>
            <input
              value={form.goal}
              onChange={(e) => setForm({ ...form, goal: e.target.value })}
              placeholder="Strength / Fat Loss"
            />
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
            value={search}
            onChange={(e) => setSearch(e.target.value)}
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
                      <button type="button" className="btn btn-sm" onClick={() => onToggleStatus(m)}>
                        {m.status === 'active' ? 'Pause' : 'Activate'}
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => onDeleteMember(m.id)}>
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
  );
}
