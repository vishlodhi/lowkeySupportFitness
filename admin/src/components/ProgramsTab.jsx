import { useState } from 'react';
import { createDefaultProgram, PROGRAM_CATEGORIES } from '../data/adminDefaults';

export function ProgramsTab({ programs, onAddProgram, onDeleteProgram }) {
  const [form, setForm] = useState(() => createDefaultProgram());

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await onAddProgram(form);
    if (ok) {
      setForm(createDefaultProgram());
    }
  }

  return (
    <>
      <form className="panel" onSubmit={handleSubmit}>
        <div className="panel-head">
          <h2 className="panel-title">Create New Training Program</h2>
        </div>
        <div className="form-row">
          <div className="field">
            <label>Program Title</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Olympic Lifting Club"
            />
          </div>
          <div className="field">
            <label>Category</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {PROGRAM_CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Schedule</label>
            <input value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} />
          </div>
          <div className="field">
            <label>Lead Coach</label>
            <input value={form.coach} onChange={(e) => setForm({ ...form, coach: e.target.value })} />
          </div>
          <div className="field">
            <label>Capacity</label>
            <input
              type="number"
              min="4"
              max="40"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
            />
          </div>
          <div className="field">
            <label>Summary</label>
            <input
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              placeholder="Short class focus..."
            />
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
                    <div className="mono muted">
                      {p.category} • {p.duration}
                    </div>
                  </td>
                  <td>{p.schedule}</td>
                  <td>{p.coach}</td>
                  <td className="mono">
                    {p.enrolled}/{p.capacity}
                  </td>
                  <td>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => onDeleteProgram(p.id)}>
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
