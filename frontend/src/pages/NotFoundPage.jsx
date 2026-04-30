import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div className="screen-center">
    <div className="empty-card narrow">
      <h2>Page not found</h2>
      <p>The page you requested does not exist or is not available in your role workspace.</p>
      <Link to="/" className="button primary">
        Back to Dashboard
      </Link>
    </div>
  </div>
);

export default NotFoundPage;
