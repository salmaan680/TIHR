const StatCard = ({ label, value, accent = 'primary' }) => (
  <div className={`stat-card ${accent}`}>
    <span className="stat-card__label">{label}</span>
    <strong className="stat-card__value">{value}</strong>
  </div>
);

export default StatCard;
