import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import AuthPage from './pages/AuthPage';
import CitizensPage from './pages/CitizensPage';
import DashboardPage from './pages/DashboardPage';
import HomePage from './pages/HomePage';
import LandCasesPage from './pages/LandCasesPage';
import './App.css';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/citizens"
          element={
            <ProtectedRoute>
              <CitizensPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/land-cases"
          element={
            <ProtectedRoute>
              <LandCasesPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Layout>
  );
}
