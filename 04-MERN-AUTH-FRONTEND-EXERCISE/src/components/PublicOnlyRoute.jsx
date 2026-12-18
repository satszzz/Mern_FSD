import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext';

const PublicOnlyRoute = () => {
  const { status } = useAuth();

  if (status === 'loading') {
    return <p className="status-text">Checking session...</p>;
  }

  if (status === 'authenticated') {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default PublicOnlyRoute;
