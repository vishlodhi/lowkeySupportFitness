import { INQUIRY_STATUSES } from '../data/adminDefaults';

export function InquiriesTab({ inquiries, onUpdateStatus, onConvert, onDelete }) {
  return (
    <div className="panel">
      <div className="panel-head">
        <h2 className="panel-title">Website Trial &amp; Callback Requests</h2>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Prospect</th>
              <th>Interest &amp; Slot</th>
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
                    onChange={(e) => onUpdateStatus(inq.id, e.target.value)}
                    style={{
                      background: 'var(--bg)',
                      color: 'var(--ink)',
                      border: '1px solid var(--border-strong)',
                      borderRadius: '8px',
                      padding: '0.35rem 0.5rem',
                    }}
                  >
                    {INQUIRY_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    {inq.status !== 'converted' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => onConvert(inq)}
                      >
                        Convert
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => onDelete(inq.id)}
                    >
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
  );
}
