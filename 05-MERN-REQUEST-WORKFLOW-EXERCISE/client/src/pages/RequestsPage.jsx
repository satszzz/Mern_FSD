import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import * as requestApi from '../api/requestApi';
import StatusBadge from '../components/StatusBadge';
import Message from '../components/Message';
import Loading from '../components/Loading';

const USER_FILTERS = ['ALL', 'DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'];
const ADMIN_FILTERS = ['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'];

const formatDate = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleString();
};

const RequestsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = user?.role === 'ADMIN';
  const filterOptions = isAdmin ? ADMIN_FILTERS : USER_FILTERS;

  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const flashMessage = location.state?.message || '';

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = isAdmin
        ? await requestApi.getAllRequests()
        : await requestApi.getMyRequests();
      setRequests(response.data?.data || []);
    } catch (err) {
      if (!err.response) {
        setError('Cannot reach the server. Please try again.');
      } else if (err.response.status !== 401) {
        setError(err.response.data?.message || 'Failed to load requests');
      }
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const filteredRequests =
    statusFilter === 'ALL'
      ? requests
      : requests.filter((item) => item.status === statusFilter);

  return (
    <main className="card card-wide">
      <div className="page-header">
        <div>
          <h1>{isAdmin ? 'All Loan Requests' : 'My Loan Requests'}</h1>
          <Link to="/dashboard">Back to Dashboard</Link>
        </div>
        {!isAdmin && (
          <Link className="btn-link" to="/requests/new">
            New request
          </Link>
        )}
      </div>

      <Message type="success" text={flashMessage} />
      <Message type="error" text={error} />

      <div className="filter-bar">
        <label htmlFor="status-filter">Status filter:</label>
        <select
          id="status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          {filterOptions.map((option) => (
            <option key={option} value={option}>
              {option === 'ALL' ? 'All' : option}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loading text="Loading requests..." />
      ) : filteredRequests.length === 0 ? (
        <p>No requests yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Loan Type</th>
                <th>Amount</th>
                <th>Tenure (Months)</th>
                <th>Status</th>
                <th>Created Date</th>
                {isAdmin && <th>Requester</th>}
                {isAdmin && <th>Email</th>}
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map((reqItem) => (
                <tr
                  key={reqItem._id}
                  className="clickable-row"
                  onClick={() => navigate(`/requests/${reqItem._id}`)}
                >
                  <td>{reqItem.loanType}</td>
                  <td>{reqItem.amount}</td>
                  <td>{reqItem.tenureMonths}</td>
                  <td>
                    <StatusBadge status={reqItem.status} />
                  </td>
                  <td>{formatDate(reqItem.createdAt)}</td>
                  {isAdmin && <td>{reqItem.user?.name || '-'}</td>}
                  {isAdmin && <td>{reqItem.user?.email || '-'}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};

export default RequestsPage;
