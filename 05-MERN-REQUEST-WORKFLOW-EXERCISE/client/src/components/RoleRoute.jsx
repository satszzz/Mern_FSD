import { Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext';
import NotAllowedPage from '../pages/NotAllowedPage';
import Loading from './Loading';

const RoleRoute = ({ allowedRoles = [] }) => {
  const { user, status } = useAuth();

  if (status === 'loading') {
    return <Loading text="Checking session..." />;
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return <NotAllowedPage />;
  }

  return <Outlet />;
};

export default RoleRoute;
