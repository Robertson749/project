import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    citizens: 0,
    openCases: 0,
    resolvedCases: 0,
    officers: 0,
  });
  const [recentCases, setRecentCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getCitizens(),
      api.getLandCases({ status: 'open' }),
      api.getLandCases({ status: 'resolved' }),
      api.getLandOfficers(),
      api.getLandCases(),
    ])
      .then(([citizens, openCases, resolvedCases, officers, allCases]) => {
        setStats({
          citizens: citizens.length,
          openCases: openCases.length,
          resolvedCases: resolvedCases.length,
          officers: officers.length,
        });
        setRecentCases(allCases.slice(0, 5));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="container">
        <p className="empty-state">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="page-title">Dashboard</h1>
      <p className="page-subtitle">Overview of citizens, land cases, and officers</p>

      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-value">{stats.citizens}</div>
          <div className="stat-label">Citizens</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{stats.openCases}</div>
          <div className="stat-label">Open Cases</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{stats.resolvedCases}</div>
          <div className="stat-label">Resolved Cases</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{stats.officers}</div>
          <div className="stat-label">Land Officers</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
        <Link to="/citizens" className="btn btn-primary">
          Manage Citizens
        </Link>
        <Link to="/land-cases" className="btn btn-secondary">
          Manage Land Cases
        </Link>
      </div>

      <h2 className="page-title">Recent Land Cases</h2>
      {recentCases.length === 0 ? (
        <p className="empty-state">No land cases yet.</p>
      ) : (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Case #</th>
                <th>Location</th>
                <th>Citizen</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentCases.map((c) => (
                <tr key={c.id}>
                  <td>{c.case_number}</td>
                  <td>{c.location}</td>
                  <td>{c.citizen?.full_name}</td>
                  <td>
                    <span className={`badge badge-${c.status}`}>{c.status}</span>
                  </td>
                  <td>{new Date(c.case_date).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
