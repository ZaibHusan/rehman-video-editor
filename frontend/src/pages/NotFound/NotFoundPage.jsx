import { Link } from 'react-router-dom';
import './NotFoundPage.css';

export default function NotFoundPage() {
  return (
    <div className="rehman-notfound">
      <div className="rehman-notfound__card">
        <span className="section-eyebrow">404</span>
        <h1>Page not found.</h1>
        <p>Let&apos;s get you back to Rehman&apos;s video editing portfolio.</p>
        <Link to="/" className="btn-primary">
          Back to Portfolio
        </Link>
      </div>
    </div>
  );
}
