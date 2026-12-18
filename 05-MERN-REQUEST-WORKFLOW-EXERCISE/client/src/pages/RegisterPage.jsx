import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { validateRegister } from '../utils/validators';
import Message from '../components/Message';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [age, setAge] = useState('');
  const [errorText, setErrorText] = useState('');
  const [errorList, setErrorList] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const validationErrors = validateRegister({ name, email, password, age });
    if (validationErrors.length > 0) {
      setErrorText('');
      setErrorList(validationErrors);
      return;
    }

    setErrorText('');
    setErrorList([]);
    setSubmitting(true);

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        age: Number(age),
      });

      navigate('/login', {
        replace: true,
        state: { successMessage: 'Registration successful. Please log in.' },
      });
    } catch (error) {
      if (!error.response) {
        setErrorText('Cannot reach the server. Please try again.');
      } else {
        const data = error.response.data || {};
        setErrorText(data.message || 'Registration failed');
        setErrorList(Array.isArray(data.errors) ? data.errors : []);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="card">
      <h1>Register</h1>
      <Message type="error" text={errorText} list={errorList} />

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <div className="password-row">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <div className="field">
          <label htmlFor="age">Age</label>
          <input
            id="age"
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />
        </div>

        <button type="submit" disabled={submitting}>
          {submitting ? 'Please wait...' : 'Register'}
        </button>
      </form>

      <p className="footer-link">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </main>
  );
};

export default RegisterPage;
