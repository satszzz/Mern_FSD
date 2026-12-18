import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';

const DashboardPage = () => {
  const { user, logout, reloadProfile } = useAuth();
  const navigate = useNavigate();

  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const heading = user?.role === 'ADMIN' ? 'Admin Dashboard' : 'Customer Dashboard';

  const handleReload = async () => {
    if (busy) return;
    setNotice('');
    setError('');
    setBusy(true);
    try {
      await reloadProfile();
      setNotice('Profile reloaded');
    } catch (err) {
      if (!err.response) {
        setError('Cannot reach the server. Please try again.');
      } else if (err.response.status !== 401) {
        setError(err.response.data?.message || 'Failed to reload profile');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    if (busy) return;
    setBusy(true);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <main className="card">
      <h1>{heading}</h1>

      {notice && (
        <div className="alert alert-success" role="status">
          {notice}
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <dl className="profile-list">
        <div>
          <dt>Name</dt>
          <dd>{user?.name}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{user?.email}</dd>
        </div>
        <div>
          <dt>Age</dt>
          <dd>{user?.age}</dd>
        </div>
        <div>
          <dt>Role</dt>
          <dd>{user?.role}</dd>
        </div>
      </dl>

      <div className="actions">
        <button type="button" onClick={handleReload} disabled={busy}>
          {busy ? 'Please wait...' : 'Reload profile'}
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={handleLogout}
          disabled={busy}
        >
          Logout
        </button>
      </div>
    </main>
  );
};

export default DashboardPage;
