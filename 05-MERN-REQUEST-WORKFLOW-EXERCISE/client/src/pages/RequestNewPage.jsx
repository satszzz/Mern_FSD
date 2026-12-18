import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import * as requestApi from '../api/requestApi';
import { LOAN_TYPES, validateRequestForm } from '../utils/validators';
import Message from '../components/Message';

const RequestNewPage = () => {
  const navigate = useNavigate();

  const [loanType, setLoanType] = useState('HOME');
  const [amount, setAmount] = useState('');
  const [tenureMonths, setTenureMonths] = useState('');
  const [purpose, setPurpose] = useState('');
  const [errorText, setErrorText] = useState('');
  const [errorList, setErrorList] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const validationErrors = validateRequestForm({
      loanType,
      amount,
      tenureMonths,
      purpose,
    });
    if (validationErrors.length > 0) {
      setErrorText('');
      setErrorList(validationErrors);
      return;
    }

    setErrorText('');
    setErrorList([]);
    setSubmitting(true);

    try {
      const response = await requestApi.createDraft({
        loanType,
        amount: Number(amount),
        tenureMonths: Number(tenureMonths),
        purpose: purpose.trim(),
      });

      const created = response.data?.data;
      navigate(`/requests/${created._id}`, {
        replace: true,
        state: { message: 'Draft saved. Submit it when you are ready.' },
      });
    } catch (err) {
      if (!err.response) {
        setErrorText('Cannot reach the server. Please try again.');
      } else if (err.response.status !== 401) {
        const data = err.response.data || {};
        setErrorText(data.message || 'Failed to save draft');
        setErrorList(Array.isArray(data.errors) ? data.errors : []);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="card">
      <div className="page-header">
        <h1>New Loan Request</h1>
        <Link to="/requests">Back to Requests</Link>
      </div>

      <Message type="error" text={errorText} list={errorList} />

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="loanType">Loan Type</label>
          <select
            id="loanType"
            value={loanType}
            onChange={(e) => setLoanType(e.target.value)}
          >
            {LOAN_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="amount">Amount</label>
          <input
            id="amount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="10000 to 10000000"
          />
        </div>

        <div className="field">
          <label htmlFor="tenureMonths">Tenure (Months)</label>
          <input
            id="tenureMonths"
            type="number"
            value={tenureMonths}
            onChange={(e) => setTenureMonths(e.target.value)}
            placeholder="6 to 360"
          />
        </div>

        <div className="field">
          <label htmlFor="purpose">Purpose</label>
          <textarea
            id="purpose"
            rows={3}
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="Describe your loan purpose (10 to 200 characters)"
          />
        </div>

        <button type="submit" disabled={submitting}>
          {submitting ? 'Please wait...' : 'Save as draft'}
        </button>
      </form>
    </main>
  );
};

export default RequestNewPage;
