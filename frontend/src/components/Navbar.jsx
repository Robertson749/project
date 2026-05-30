import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          Land<span>Registry</span>
        </Link>
        <nav className="navbar-links">
          <Link to="/">Home</Link>
          {isAuthenticated ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/citizens">Citizens</Link>
              <Link to="/land-cases">Land Cases</Link>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                Logout ({user?.username})
              </button>
            </>
          ) : (
            <Link to="/auth" className="btn btn-primary btn-sm">
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
