import { Link } from 'react-router-dom';
import './NotFoundPage.css';

export default function NotFoundPage() {
  return (
    <div className="rehman-notfound">
      <div className="rehman-notfound__card">
        <span className="section-eyebrow">404</span>
        <h1>
          Page <span className="rehman-glow-word">not found.</span>
        </h1>
        <p>Let&apos;s get you back to the portfolio.</p>
        <Link to="/" className="btn-primary">
          Back to Portfolio
        </Link>
      </div>
    </div>
  );
}
