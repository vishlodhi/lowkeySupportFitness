import { useState } from 'react';
import { createDefaultTransformation } from '../data/adminDefaults';
import { compressImageToDataUrl } from '../utils/formatters';

export function TransformationsTab({
  transformations,
  onAddTransformation,
  onDeleteTransformation,
  onError,
}) {
  const [form, setForm] = useState(() => createDefaultTransformation());

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setForm((prev) => ({ ...prev, image: dataUrl }));
    } catch (err) {
      if (onError) onError(err.message);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await onAddTransformation(form);
    if (ok) {
      setForm(createDefaultTransformation());
    }
  }

  return (
    <>
      <form className="panel" onSubmit={handleSubmit}>
        <div className="panel-head">
          <h2 className="panel-title">Upload Member Transformation</h2>
        </div>
        <div className="form-row">
          <div className="field">
            <label>Member Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Vishal Lodhi"
            />
          </div>
          <div className="field">
            <label>Milestone / Result</label>
            <input
              required
              value={form.result}
              onChange={(e) => setForm({ ...form, result: e.target.value })}
              placeholder="e.g. -21 kg Fat Loss"
            />
          </div>
          <div className="field">
            <label>Timeframe</label>
            <input
              value={form.timeframe}
              onChange={(e) => setForm({ ...form, timeframe: e.target.value })}
              placeholder="e.g. 24 Weeks"
            />
          </div>
          <div className="field">
            <label>Program / Plan</label>
            <input
              value={form.plan}
              onChange={(e) => setForm({ ...form, plan: e.target.value })}
              placeholder="Support Pro"
            />
          </div>
          <div className="field">
            <label>Upload Photo (Phone / PC)</label>
            <input type="file" accept="image/*" onChange={handleFileSelect} />
          </div>
          <div className="field">
            <label>Or Photo URL</label>
            <input
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="https://... or auto-filled from upload"
            />
          </div>
        </div>
        <div className="field" style={{ marginTop: '0.85rem' }}>
          <label>Transformation Story</label>
          <input
            value={form.story}
            onChange={(e) => setForm({ ...form, story: e.target.value })}
            placeholder="How they achieved this milestone..."
          />
        </div>
        {form.image && (
          <div style={{ marginTop: '0.85rem' }}>
            <img
              src={form.image}
              alt="Preview"
              style={{
                width: '120px',
                height: '120px',
                objectFit: 'cover',
                borderRadius: '12px',
                border: '1px solid var(--border)',
              }}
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
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => onDeleteTransformation(item.id)}
                    >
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
  );
}
