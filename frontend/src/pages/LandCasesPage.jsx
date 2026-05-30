import { useEffect, useState } from 'react';
import { api } from '../services/api';

const EMPTY_FORM = {
  location: '',
  description: '',
  status: 'open',
  citizen_id: '',
  officer_ids: [],
};

export default function LandCasesPage() {
  const [cases, setCases] = useState([]);
  const [citizens, setCitizens] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [statusFilter, setStatusFilter] = useState('all');
  const [locationSearch, setLocationSearch] = useState('');
  const [citizenFilter, setCitizenFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [officerModalOpen, setOfficerModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [newOfficer, setNewOfficer] = useState({ full_name: '', badge_number: '', department: '' });

  const buildParams = () => {
    const params = {};
    if (statusFilter !== 'all') params.status = statusFilter;
    if (locationSearch.trim()) params.location = locationSearch.trim();
    if (citizenFilter) params.citizen_id = citizenFilter;
    return params;
  };

  const loadData = () => {
    setLoading(true);
    const params = buildParams();
    const casesPromise = citizenFilter
      ? api.getLandCasesByCitizen(citizenFilter, params)
      : api.getLandCases(params);

    Promise.all([casesPromise, api.getCitizens(), api.getLandOfficers()])
      .then(([caseData, citizenData, officerData]) => {
        setCases(caseData);
        setCitizens(citizenData);
        setOfficers(officerData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, locationSearch, citizenFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, citizen_id: citizens[0]?.id?.toString() || '' });
    setModalOpen(true);
    setError('');
  };

  const openEdit = (landCase) => {
    setEditingId(landCase.id);
    setForm({
      location: landCase.location,
      description: landCase.description || '',
      status: landCase.status,
      citizen_id: landCase.citizen_id?.toString() || '',
      officer_ids: (landCase.assigned_officers || []).map((o) => o.id),
    });
    setModalOpen(true);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const body = {
      location: form.location,
      description: form.description,
      status: form.status,
      citizen_id: Number(form.citizen_id),
      officer_ids: form.officer_ids.map(Number),
    };

    try {
      if (editingId) {
        await api.updateLandCase(editingId, body);
        setMessage('Land case updated successfully.');
      } else {
        await api.createLandCase(body);
        setMessage('Land case created. Date and time saved automatically.');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id, caseNumber) => {
    if (!window.confirm(`Delete case ${caseNumber}?`)) return;
    try {
      await api.deleteLandCase(id);
      setMessage('Land case deleted.');
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleOfficer = (officerId) => {
    setForm((prev) => {
      const ids = prev.officer_ids.includes(officerId)
        ? prev.officer_ids.filter((id) => id !== officerId)
        : [...prev.officer_ids, officerId];
      return { ...prev, officer_ids: ids };
    });
  };

  const handleCreateOfficer = async (e) => {
    e.preventDefault();
    try {
      await api.createLandOfficer(newOfficer);
      setMessage('Land officer added.');
      setOfficerModalOpen(false);
      setNewOfficer({ full_name: '', badge_number: '', department: '' });
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <h1 className="page-title">Land Cases Management</h1>
      <p className="page-subtitle">
        Create, search, and manage land cases. Case date and time are saved automatically on creation.
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="filter-pills">
        {['all', 'open', 'resolved'].map((s) => (
          <button
            key={s}
            type="button"
            className={statusFilter === s ? 'active' : ''}
            onClick={() => setStatusFilter(s)}
          >
            {s === 'all' ? 'All Cases' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="toolbar">
        <div className="form-group">
          <label className="label">Search by Location</label>
          <input
            className="input"
            placeholder="e.g. Oak Street"
            value={locationSearch}
            onChange={(e) => setLocationSearch(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="label">Filter by Citizen</label>
          <select
            className="select"
            value={citizenFilter}
            onChange={(e) => setCitizenFilter(e.target.value)}
          >
            <option value="">All Citizens</option>
            {citizens.map((c) => (
              <option key={c.id} value={c.id}>
                {c.full_name}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          New Land Case
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => setOfficerModalOpen(true)}>
          Add Land Officer
        </button>
      </div>

      {loading ? (
        <p className="empty-state">Loading land cases...</p>
      ) : cases.length === 0 ? (
        <p className="empty-state">No land cases match your filters.</p>
      ) : (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Case #</th>
                <th>Location</th>
                <th>Citizen</th>
                <th>Officers</th>
                <th>Status</th>
                <th>Case Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((c) => (
                <tr key={c.id}>
                  <td>{c.case_number}</td>
                  <td>{c.location}</td>
                  <td>{c.citizen?.full_name}</td>
                  <td>
                    {(c.assigned_officers || []).map((o) => o.full_name).join(', ') || '—'}
                  </td>
                  <td>
                    <span className={`badge badge-${c.status}`}>{c.status}</span>
                  </td>
                  <td>{new Date(c.case_date).toLocaleString()}</td>
                  <td className="actions-cell">
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(c)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(c.id, c.case_number)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingId ? 'Update Land Case' : 'New Land Case'}</h2>
            {!editingId && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '-0.5rem' }}>
                Case date and time will be recorded automatically.
              </p>
            )}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="label">Citizen</label>
                <select
                  className="select"
                  value={form.citizen_id}
                  onChange={(e) => setForm({ ...form, citizen_id: e.target.value })}
                  required
                >
                  <option value="">Select citizen</option>
                  {citizens.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.full_name} ({c.national_id})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="label">Location</label>
                <input
                  className="input"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="label">Description</label>
                <textarea
                  className="input"
                  style={{ minHeight: 80 }}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="label">Status</label>
                <select
                  className="select"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="open">Open</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
              <div className="form-group">
                <label className="label">Assigned Officers</label>
                {officers.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No officers yet. Add one first.</p>
                ) : (
                  officers.map((o) => (
                    <label key={o.id} style={{ display: 'block', marginBottom: '0.35rem' }}>
                      <input
                        type="checkbox"
                        checked={form.officer_ids.includes(o.id)}
                        onChange={() => toggleOfficer(o.id)}
                      />{' '}
                      {o.full_name} ({o.badge_number})
                    </label>
                  ))
                )}
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Update' : 'Create'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {officerModalOpen && (
        <div className="modal-overlay" onClick={() => setOfficerModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Add Land Officer</h2>
            <form onSubmit={handleCreateOfficer}>
              <div className="form-group">
                <label className="label">Full Name</label>
                <input
                  className="input"
                  value={newOfficer.full_name}
                  onChange={(e) => setNewOfficer({ ...newOfficer, full_name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="label">Badge Number</label>
                <input
                  className="input"
                  value={newOfficer.badge_number}
                  onChange={(e) => setNewOfficer({ ...newOfficer, badge_number: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="label">Department</label>
                <input
                  className="input"
                  value={newOfficer.department}
                  onChange={(e) => setNewOfficer({ ...newOfficer, department: e.target.value })}
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">
                  Add Officer
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setOfficerModalOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
