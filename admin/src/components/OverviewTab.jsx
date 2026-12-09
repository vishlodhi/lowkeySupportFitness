import { formatINR } from '../utils/formatters';

export function OverviewTab({ dashboard, programsCount, onNavigateTab }) {
  const metrics = dashboard?.metrics;

  return (
    <>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Active Members</div>
          <div className="kpi-value">{metrics?.activeMembers ?? 0}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Est. Monthly Revenue</div>
          <div className="kpi-value">{formatINR(metrics?.estimatedMonthlyRevenue)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">New Trial Leads</div>
          <div className="kpi-value">{metrics?.newInquiries ?? 0}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Live Programs</div>
          <div className="kpi-value">{metrics?.totalPrograms ?? programsCount}</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-head">
            <h2 className="panel-title">Recent Trial Leads</h2>
            <button type="button" className="btn btn-sm" onClick={() => onNavigateTab('inquiries')}>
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
            <button type="button" className="btn btn-sm" onClick={() => onNavigateTab('members')}>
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
  );
}
