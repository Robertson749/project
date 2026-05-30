import { useEffect, useState } from 'react';
import { api } from '../services/api';

const EMPTY_FORM = { full_name: '', national_id: '', phone: '', address: '' };

export default function CitizensPage() {
  const [citizens, setCitizens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadCitizens = () => {
    setLoading(true);
    api
      .getCitizens()
      .then(setCitizens)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCitizens();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
    setError('');
    setMessage('');
  };

  const openEdit = (citizen) => {
    setEditingId(citizen.id);
    setForm({
      full_name: citizen.full_name,
      national_id: citizen.national_id,
      phone: citizen.phone || '',
      address: citizen.address || '',
    });
    setModalOpen(true);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.updateCitizen(editingId, form);
        setMessage('Citizen updated successfully.');
      } else {
        await api.createCitizen(form);
        setMessage('Citizen registered successfully.');
      }
      setModalOpen(false);
      loadCitizens();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name} and all related land cases?`)) return;
    try {
      await api.deleteCitizen(id);
      setMessage('Citizen and related land cases deleted.');
      loadCitizens();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <h1 className="page-title">Citizen Management</h1>
      <p className="page-subtitle">Register and manage citizens in the land registry</p>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="toolbar">
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          Register New Citizen
        </button>
      </div>

      {loading ? (
        <p className="empty-state">Loading citizens...</p>
      ) : citizens.length === 0 ? (
        <p className="empty-state">No citizens registered yet.</p>
      ) : (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>National ID</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {citizens.map((c) => (
                <tr key={c.id}>
                  <td>{c.full_name}</td>
                  <td>{c.national_id}</td>
                  <td>{c.phone || '—'}</td>
                  <td>{c.address || '—'}</td>
                  <td className="actions-cell">
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(c)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(c.id, c.full_name)}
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
            <h2>{editingId ? 'Update Citizen' : 'Register Citizen'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="label">Full Name</label>
                <input
                  className="input"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="label">National ID</label>
                <input
                  className="input"
                  value={form.national_id}
                  onChange={(e) => setForm({ ...form, national_id: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="label">Phone</label>
                <input
                  className="input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="label">Address</label>
                <input
                  className="input"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Update' : 'Register'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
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
