import { useEffect, useState } from 'react';

import LoadingScreen from '../components/LoadingScreen';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import { resourceService } from '../services/resourceService';

const ReportsPage = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadReports = async () => {
      setLoading(true);

      try {
        const data = await resourceService.getSummary();
        setSummary(data);
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Failed to load reports.');
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  if (loading) {
    return <LoadingScreen label="Loading analytics and reports..." />;
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Reports and Analytics"
        title="Operational Summary"
        description="High-level counts and workflow distributions across the full regulatory ecosystem."
      />

      {error ? <div className="feedback-banner error">{error}</div> : null}

      <section className="stat-grid">
        {(summary?.cards || []).map((card) => (
          <StatCard key={card.label} label={card.label} value={card.value} accent={card.accent} />
        ))}
      </section>

      <section className="chart-grid">
        {Object.entries(summary?.charts || {}).map(([key, values]) => (
          <article key={key} className="insight-card">
            <div className="insight-card__header">
              <h2>{key.replace(/([A-Z])/g, ' $1')}</h2>
              <p>Current status distribution for this module.</p>
            </div>
            <div className="legend-list">
              {Object.entries(values).map(([label, value]) => (
                <div key={label} className="legend-item">
                  <span>{label}</span>
                  <strong>{String(value)}</strong>
                </div>
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
};

export default ReportsPage;
