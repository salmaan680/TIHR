import { startTransition, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import BarChartWidget from '../components/BarChartWidget';
import DonutChart from '../components/DonutChart';
import LoadingScreen from '../components/LoadingScreen';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../services/formatters';
import { navigationItems } from '../services/moduleConfig';
import { resourceService } from '../services/resourceService';

const roleNarratives = {
  'super-admin': 'Oversee users, approvals, compliance, and cross-module performance.',
  'admin-officer': 'Review operational queues, process approvals, and keep casework moving.',
  investor: 'Track your applications, investment pipeline, and incentive opportunities.',
  'hotel-owner': 'Manage hotel registration, inspections, compliance, and licensing updates.',
  inspector: 'Stay on top of assigned inspections, reports, and follow-up actions.',
};

const humanise = (key) =>
  key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase())
    .trim();

const DashboardPage = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadSummary = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await resourceService.getSummary();
        startTransition(() => setSummary(data));
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard summary.');
      } finally {
        setLoading(false);
      }
    };
    loadSummary();
  }, []);

  const quickActions = navigationItems
    .filter((item) => item.roles.includes(user.role) && item.path !== '/' && item.path !== '/notifications')
    .slice(0, 5);

  if (loading) return <LoadingScreen label="Loading dashboard insights..." />;

  const chartEntries = Object.entries(summary?.charts || {});
  // Alternate donut / bar for visual variety
  const donutKeys = chartEntries.filter((_, i) => i % 2 === 0).map(([k]) => k);

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Role Dashboard"
        title={`Hello, ${user.name}`}
        description={roleNarratives[user.role]}
        actions={
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/reports" className="button primary">Analytics &amp; Reports</Link>
            <Link to="/notifications" className="button secondary">View Alerts</Link>
          </div>
        }
      />

      {error ? <div className="feedback-banner error">{error}</div> : null}

      {/* KPI cards */}
      <section className="stat-grid">
        {(summary?.cards || []).map((card) => (
          <StatCard key={card.label} label={card.label} value={card.value} accent={card.accent} />
        ))}
      </section>

      {/* Charts row */}
      {chartEntries.length > 0 && (
        <section>
          <div className="section-label">Status Breakdown</div>
          <div className="chart-mosaic">
            {chartEntries.map(([key, values]) =>
              donutKeys.includes(key) ? (
                <DonutChart key={key} data={values} title={humanise(key)} />
              ) : (
                <BarChartWidget key={key} data={values} title={humanise(key)} />
              )
            )}
          </div>
        </section>
      )}

      {/* Bottom row */}
      <section className="insight-grid">
        {/* Quick actions */}
        <article className="insight-card">
          <div className="insight-card__header">
            <h2>Quick Actions</h2>
            <p>Jump straight into the operational areas you use most.</p>
          </div>
          <div className="action-grid">
            {quickActions.map((item) => (
              <Link key={item.path} to={item.path} className="action-tile">
                <strong>{item.label}</strong>
                <span>Open workspace</span>
              </Link>
            ))}
          </div>
        </article>

        {/* Recent notifications */}
        <article className="insight-card">
          <div className="insight-card__header">
            <h2>Recent Notifications</h2>
            <p>Fresh alerts tied to approvals, inspections, compliance, and licensing.</p>
          </div>
          {(summary?.recentNotifications || []).length ? (
            <div className="notification-list">
              {summary.recentNotifications.map((item) => (
                <div key={item._id} className={`notification-item ${item.status}`}>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.message}</p>
                  </div>
                  <small>{formatDateTime(item.createdAt)}</small>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-card">
              <h3>All clear</h3>
              <p>No recent notifications are waiting for you right now.</p>
            </div>
          )}
        </article>
      </section>
    </div>
  );
};

export default DashboardPage;
