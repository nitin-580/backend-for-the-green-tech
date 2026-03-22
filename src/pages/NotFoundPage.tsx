import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="login-page">
      <div className="login-layout">
        <section className="login-card">
          <span className="eyebrow">404</span>
          <h1>Page not found</h1>
          <p>The route you requested does not exist in this dashboard.</p>
          <Link className="primary-button" to="/">
            Go to dashboard
          </Link>
        </section>
      </div>
    </div>
  );
}
