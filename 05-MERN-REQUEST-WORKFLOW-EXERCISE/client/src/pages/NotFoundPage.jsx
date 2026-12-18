import { Link } from 'react-router';

const NotFoundPage = () => {
  return (
    <main className="card">
      <h1>Page Not Found</h1>
      <p>The page you are looking for does not exist.</p>
      <p className="footer-link">
        <Link to="/">Go back home</Link>
      </p>
    </main>
  );
};

export default NotFoundPage;
