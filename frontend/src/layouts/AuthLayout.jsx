import { Link } from 'react-router-dom';

const AuthLayout = ({ title, subtitle, children, alternateText, alternatePath, alternateLabel }) => (
  <div className="auth-shell">
    <section className="auth-hero">
      <span className="eyebrow">Tourism Investment and Hotel Regulation Management System</span>
      <h1>Coordinate investment, licensing, compliance, and inspections from one control room.</h1>
      <p>
        Designed for multi-role government operations with clean workflows for investors, hotel
        owners, inspectors, and administrators.
      </p>
    </section>

    <section className="auth-panel">
      <div className="auth-card">
        <h2>{title}</h2>
        <p>{subtitle}</p>
        {children}
        <div className="auth-card__footer">
          <span>{alternateText}</span>
          <Link to={alternatePath}>{alternateLabel}</Link>
        </div>
      </div>
    </section>
  </div>
);

export default AuthLayout;
