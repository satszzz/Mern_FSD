import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { useAuth } from '../context/AuthContext';
import * as requestApi from '../api/requestApi';
import {
  LOAN_TYPES,
  validateDecisionRemarks,
  validateRequestForm,
} from '../utils/validators';
import StatusBadge from '../components/StatusBadge';
import ConfirmInline from '../components/ConfirmInline';
import Message from '../components/Message';
import Loading from '../components/Loading';

const formatDate = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleString();
};

const RequestDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionState, setActionState] = useState('idle');
  const [mode, setMode] = useState('view');

  const [successMessage, setSuccessMessage] = useState(location.state?.message || '');
  const [actionError, setActionError] = useState('');
  const [actionErrorList, setActionErrorList] = useState([]);

  // Edit form fields (DRAFT owner)
  const [editLoanType, setEditLoanType] = useState('HOME');
  const [editAmount, setEditAmount] = useState('');
  const [editTenureMonths, setEditTenureMonths] = useState('');
  const [editPurpose, setEditPurpose] = useState('');

  // Decision remarks (ADMIN on PENDING)
  const [remarks, setRemarks] = useState('');

  const syncEditForm = (data) => {
    setEditLoanType(data.loanType || 'HOME');
    setEditAmount(data.amount !== undefined ? String(data.amount) : '');
    setEditTenureMonths(
      data.tenureMonths !== undefined ? String(data.tenureMonths) : ''
    );
    setEditPurpose(data.purpose || '');
  };

  const fetchRequest = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const response = await requestApi.getRequestById(id);
      const data = response.data?.data;
      setRequest(data);
      syncEditForm(data);
    } catch (err) {
      setRequest(null);
      if (!err.response) {
        setLoadError('Cannot reach the server. Please try again.');
      } else if (err.response.status !== 401) {
        setLoadError(err.response.data?.message || 'Failed to load request');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchRequest();
  }, [fetchRequest]);

  const ownerId = request?.user?._id || request?.user;
  const isOwner = Boolean(user && ownerId && String(ownerId) === String(user._id));
  const isAdmin = user?.role === 'ADMIN';
  const isBusy = actionState === 'running';

  const clearFeedback = () => {
    setSuccessMessage('');
    setActionError('');
    setActionErrorList([]);
  };

  const handleActionError = async (err) => {
    setActionState('failed');
    if (!err.response) {
      setActionError('Cannot reach the server. Please try again.');
      return;
    }

    const status = err.response.status;
    if (status === 401) return;

    const data = err.response.data || {};
    setActionError(data.message || 'Action failed');
    setActionErrorList(Array.isArray(data.errors) ? data.errors : []);

    if (status === 409) {
      setMode('view');
      await fetchRequest();
    } else if (status === 404) {
      setRequest(null);
      setLoadError('Request not found');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (isBusy) return;

    const validationErrors = validateRequestForm({
      loanType: editLoanType,
      amount: editAmount,
      tenureMonths: editTenureMonths,
      purpose: editPurpose,
    });
    if (validationErrors.length > 0) {
      setSuccessMessage('');
      setActionError('');
      setActionErrorList(validationErrors);
      return;
    }

    clearFeedback();
    setActionState('running');
    try {
      const response = await requestApi.editDraft(id, {
        loanType: editLoanType,
        amount: Number(editAmount),
        tenureMonths: Number(editTenureMonths),
        purpose: editPurpose.trim(),
      });
      setActionState('done');
      setMode('view');
      setSuccessMessage(response.data?.message || 'Draft updated successfully');
      await fetchRequest();
    } catch (err) {
      await handleActionError(err);
    }
  };

  const handleSubmitDraft = async () => {
    if (isBusy) return;
    clearFeedback();
    setActionState('running');
    try {
      const response = await requestApi.submitDraft(id);
      setActionState('done');
      setMode('view');
      setSuccessMessage(response.data?.message || 'Request submitted successfully');
      await fetchRequest();
    } catch (err) {
      await handleActionError(err);
    }
  };

  const handleDiscardDraft = async () => {
    if (isBusy) return;
    clearFeedback();
    setActionState('running');
    try {
      await requestApi.discardDraft(id);
      setActionState('done');
      navigate('/requests', {
        replace: true,
        state: { message: 'Draft discarded.' },
      });
    } catch (err) {
      await handleActionError(err);
    }
  };

  const handleCancelRequest = async () => {
    if (isBusy) return;
    clearFeedback();
    setActionState('running');
    try {
      const response = await requestApi.cancelRequest(id);
      setActionState('done');
      setMode('view');
      setSuccessMessage(response.data?.message || 'Request cancelled successfully');
      await fetchRequest();
    } catch (err) {
      await handleActionError(err);
    }
  };

  const handleStartReject = () => {
    const errors = validateDecisionRemarks('REJECTED', remarks);
    if (errors.length > 0) {
      clearFeedback();
      setActionErrorList(errors);
      return;
    }
    clearFeedback();
    setMode('confirmReject');
  };

  const handleStartApprove = () => {
    const errors = validateDecisionRemarks('APPROVED', remarks);
    if (errors.length > 0) {
      clearFeedback();
      setActionErrorList(errors);
      return;
    }
    clearFeedback();
    setMode('confirmApprove');
  };

  const handleDecision = async (decision) => {
    if (isBusy) return;
    const errors = validateDecisionRemarks(decision, remarks);
    if (errors.length > 0) {
      clearFeedback();
      setActionErrorList(errors);
      setMode('view');
      return;
    }

    clearFeedback();
    setActionState('running');
    try {
      const trimmed = remarks.trim();
      const payload = trimmed ? { status: decision, remarks: trimmed } : { status: decision };
      const response = await requestApi.decideRequest(id, payload);
      setActionState('done');
      setMode('view');
      setSuccessMessage(response.data?.message || 'Decision saved');
      await fetchRequest();
    } catch (err) {
      await handleActionError(err);
    }
  };

  if (loading && !request && !loadError) {
    return <Loading text="Loading request..." />;
  }

  if (loadError) {
    return (
      <main className="card">
        <h1>Request Detail</h1>
        <Message type="error" text={loadError} />
        <p className="footer-link">
          <Link to="/requests">Back to Requests</Link>
        </p>
      </main>
    );
  }

  return (
    <main className="card card-wide">
      <div className="page-header">
        <div>
          <h1>Loan Request Detail</h1>
          <Link to="/requests">Back to Requests</Link>
        </div>
        {request && <StatusBadge status={request.status} />}
      </div>

      <Message type="success" text={successMessage} />
      <Message type="error" text={actionError} list={actionErrorList} />

      {request && mode === 'edit' ? (
        <form onSubmit={handleEditSubmit} noValidate>
          <div className="field">
            <label htmlFor="editLoanType">Loan Type</label>
            <select
              id="editLoanType"
              value={editLoanType}
              onChange={(e) => setEditLoanType(e.target.value)}
            >
              {LOAN_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="editAmount">Amount</label>
            <input
              id="editAmount"
              type="number"
              value={editAmount}
              onChange={(e) => setEditAmount(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="editTenureMonths">Tenure (Months)</label>
            <input
              id="editTenureMonths"
              type="number"
              value={editTenureMonths}
              onChange={(e) => setEditTenureMonths(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="editPurpose">Purpose</label>
            <textarea
              id="editPurpose"
              rows={3}
              value={editPurpose}
              onChange={(e) => setEditPurpose(e.target.value)}
            />
          </div>

          <div className="actions">
            <button type="submit" disabled={isBusy}>
              {isBusy ? 'Please wait...' : 'Save changes'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={isBusy}
              onClick={() => {
                syncEditForm(request);
                clearFeedback();
                setMode('view');
              }}
            >
              Cancel edit
            </button>
          </div>
        </form>
      ) : (
        request && (
          <dl className="profile-list">
            {isAdmin && request.user && (
              <div>
                <dt>Requester</dt>
                <dd>
                  {request.user.name} ({request.user.email})
                </dd>
              </div>
            )}
            <div>
              <dt>Loan Type</dt>
              <dd>{request.loanType}</dd>
            </div>
            <div>
              <dt>Amount</dt>
              <dd>{request.amount}</dd>
            </div>
            <div>
              <dt>Tenure (Months)</dt>
              <dd>{request.tenureMonths}</dd>
            </div>
            <div>
              <dt>Purpose</dt>
              <dd>{request.purpose}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <StatusBadge status={request.status} />
              </dd>
            </div>
            <div>
              <dt>Created At</dt>
              <dd>{formatDate(request.createdAt)}</dd>
            </div>
            <div>
              <dt>Submitted At</dt>
              <dd>{formatDate(request.submittedAt)}</dd>
            </div>
            <div>
              <dt>Reviewed By</dt>
              <dd>{request.reviewedBy?.name || '-'}</dd>
            </div>
            <div>
              <dt>Reviewed At</dt>
              <dd>{formatDate(request.reviewedAt)}</dd>
            </div>
            <div>
              <dt>Remarks</dt>
              <dd>{request.remarks || '-'}</dd>
            </div>
          </dl>
        )
      )}

      {/* Owner actions in DRAFT */}
      {request && isOwner && request.status === 'DRAFT' && mode !== 'edit' && (
        <div className="action-section">
          {mode === 'confirmSubmit' ? (
            <ConfirmInline
              prompt="After submitting you cannot edit. Are you sure?"
              busy={isBusy}
              onConfirm={handleSubmitDraft}
              onCancel={() => setMode('view')}
            />
          ) : mode === 'confirmDiscard' ? (
            <ConfirmInline
              prompt="Are you sure you want to discard this draft?"
              busy={isBusy}
              onConfirm={handleDiscardDraft}
              onCancel={() => setMode('view')}
            />
          ) : (
            <div className="actions">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => {
                  clearFeedback();
                  syncEditForm(request);
                  setMode('edit');
                }}
              >
                Edit
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => {
                  clearFeedback();
                  setMode('confirmSubmit');
                }}
              >
                Submit
              </button>
              <button
                type="button"
                className="btn-danger"
                disabled={isBusy}
                onClick={() => {
                  clearFeedback();
                  setMode('confirmDiscard');
                }}
              >
                Discard
              </button>
            </div>
          )}
        </div>
      )}

      {/* Owner action in PENDING */}
      {request && isOwner && request.status === 'PENDING' && (
        <div className="action-section">
          {mode === 'confirmCancel' ? (
            <ConfirmInline
              prompt="Are you sure you want to cancel this request?"
              busy={isBusy}
              onConfirm={handleCancelRequest}
              onCancel={() => setMode('view')}
            />
          ) : (
            <div className="actions">
              <button
                type="button"
                className="btn-danger"
                disabled={isBusy}
                onClick={() => {
                  clearFeedback();
                  setMode('confirmCancel');
                }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      {/* ADMIN actions in PENDING */}
      {request && isAdmin && request.status === 'PENDING' && (
        <div className="action-section">
          <div className="field">
            <label htmlFor="remarks">Remarks (required when rejecting, max 300 chars)</label>
            <textarea
              id="remarks"
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              disabled={isBusy}
            />
          </div>

          {mode === 'confirmApprove' ? (
            <ConfirmInline
              prompt="Are you sure you want to approve this request?"
              busy={isBusy}
              onConfirm={() => handleDecision('APPROVED')}
              onCancel={() => setMode('view')}
            />
          ) : mode === 'confirmReject' ? (
            <ConfirmInline
              prompt="Are you sure you want to reject this request?"
              busy={isBusy}
              onConfirm={() => handleDecision('REJECTED')}
              onCancel={() => setMode('view')}
            />
          ) : (
            <div className="actions">
              <button
                type="button"
                className="btn-success"
                disabled={isBusy}
                onClick={handleStartApprove}
              >
                Approve
              </button>
              <button
                type="button"
                className="btn-danger"
                disabled={isBusy}
                onClick={handleStartReject}
              >
                Reject
              </button>
            </div>
          )}
        </div>
      )}
    </main>
  );
};

export default RequestDetailPage;
