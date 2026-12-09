import { formatINR } from '../utils/formatters';

export function StudioTab({ gymInfo, plans, onChangeGymInfo, onSaveGymInfo }) {
  if (!gymInfo) return null;

  return (
    <div className="grid-2">
      <form className="panel" onSubmit={onSaveGymInfo}>
        <div className="panel-head">
          <h2 className="panel-title">Studio Details</h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="field">
            <label>Gym Name</label>
            <input value={gymInfo.name} onChange={(e) => onChangeGymInfo({ ...gymInfo, name: e.target.value })} />
          </div>
          <div className="field">
            <label>Tagline</label>
            <input value={gymInfo.tagline} onChange={(e) => onChangeGymInfo({ ...gymInfo, tagline: e.target.value })} />
          </div>
          <div className="field">
            <label>Address</label>
            <input value={gymInfo.address} onChange={(e) => onChangeGymInfo({ ...gymInfo, address: e.target.value })} />
          </div>
          <div className="field">
            <label>Operating Hours</label>
            <input value={gymInfo.hours} onChange={(e) => onChangeGymInfo({ ...gymInfo, hours: e.target.value })} />
          </div>
          <div className="field">
            <label>Phone</label>
            <input value={gymInfo.phone} onChange={(e) => onChangeGymInfo({ ...gymInfo, phone: e.target.value })} />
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
  );
}
