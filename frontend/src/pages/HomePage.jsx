import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="container">
      <section className="hero">
        <h1>Land Registry Management System</h1>
        <p>
          Register citizens, manage land cases, assign land officers, and track open or
          resolved disputes — all in one secure platform.
        </p>
        <div className="hero-actions">
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn btn-primary">
              Open Dashboard
            </Link>
          ) : (
            <Link to="/auth" className="btn btn-primary">
              Staff Login
            </Link>
          )}
        </div>
      </section>

      <div className="feature-grid">
        <div className="card feature-card">
          <h3>Citizen Management</h3>
          <p>Register, view, update, and remove citizens. Deleting a citizen removes their land cases.</p>
        </div>
        <div className="card feature-card">
          <h3>Land Cases</h3>
          <p>Create cases with automatic date/time, search by location, and filter open or resolved cases.</p>
        </div>
        <div className="card feature-card">
          <h3>Land Officers</h3>
          <p>Assign multiple officers to cases. Officers can handle many cases at once.</p>
        </div>
      </div>
    </div>
  );
}
