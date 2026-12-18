import { Link } from 'react-router';

const NotAllowedPage = () => {
  return (
    <main className="card">
      <h1>Not Allowed</h1>
      <p>You do not have permission to open this page.</p>
      <p className="footer-link">
        <Link to="/requests">Back to Requests</Link>
      </p>
    </main>
  );
};

export default NotAllowedPage;
