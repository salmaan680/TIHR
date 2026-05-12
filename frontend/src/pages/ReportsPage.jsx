import { useEffect, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import LoadingScreen from '../components/LoadingScreen';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import { formatDateTime } from '../services/formatters';
import { resourceService } from '../services/resourceService';

/* ─── palette ─────────────────────────────────────────────────── */
const PALETTE = [
  '#0d9488', '#0891b2', '#26845d', '#c46c1c',
  '#b53d37', '#7c3aed', '#db2777', '#ea580c',
];

/* ─── helpers ─────────────────────────────────────────────────── */
const humanise = (key) =>
  key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase()).trim();

const toEntries = (obj) =>
  Object.entries(obj || {}).map(([name, value], i) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, ' '),
    value: Number(value),
    fill: PALETTE[i % PALETTE.length],
  }));

/* ─── tooltip ─────────────────────────────────────────────────── */
const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <span className="chart-tooltip__label">{label ?? payload[0].name}</span>
      <strong className="chart-tooltip__value">{payload[0].value}</strong>
    </div>
  );
};

/* ─── chart blocks ────────────────────────────────────────────── */
const DonutBlock = ({ data, title }) => {
  const entries = toEntries(data);
  const total = entries.reduce((s, e) => s + e.value, 0);
  return (
    <div className="chart-widget">
      <div className="chart-widget__header">
        <h3 className="chart-widget__title">{title}</h3>
        <span className="chart-widget__total">{total} total</span>
      </div>
      {total === 0 ? (
        <div className="chart-empty">No data yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie data={entries} cx="50%" cy="50%" innerRadius={58} outerRadius={88}
              paddingAngle={3} dataKey="value" strokeWidth={0}>
              {entries.map((e, i) => <Cell key={i} fill={e.fill} />)}
            </Pie>
            <Tooltip content={<Tip />} />
            <Legend iconType="circle" iconSize={8}
              formatter={(v) => <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>{v}</span>} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

const BarBlock = ({ data, title }) => {
  const entries = toEntries(data);
  return (
    <div className="chart-widget">
      <div className="chart-widget__header">
        <h3 className="chart-widget__title">{title}</h3>
      </div>
      {!entries.length ? (
        <div className="chart-empty">No data yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={entries} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(13,148,136,0.08)" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--muted)' }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip content={<Tip />} cursor={{ fill: 'rgba(13,148,136,0.05)' }} />
            <Bar dataKey="value" radius={[8, 8, 0, 0]}>
              {entries.map((e, i) => <Cell key={i} fill={e.fill} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

/* ─── summary table ───────────────────────────────────────────── */
const SummaryTable = ({ charts }) => {
  const rows = Object.entries(charts || {}).flatMap(([module, values]) =>
    Object.entries(values).map(([status, count]) => ({ module: humanise(module), status, count }))
  );

  if (!rows.length) return null;

  return (
    <section className="report-table-section">
      <div className="section-label">Full Data Table</div>
      <div className="table-shell">
        <table className="data-table">
          <thead>
            <tr>
              <th>Module</th>
              <th>Status</th>
              <th>Count</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td>{r.module}</td>
                <td>
                  <span className={`status-badge ${r.status}`}>{r.status}</span>
                </td>
                <td><strong>{r.count}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

/* ─── page ────────────────────────────────────────────────────── */
const ReportsPage = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const printRef = useRef();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await resourceService.getSummary();
        setSummary(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load reports.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handlePrint = () => window.print();

  if (loading) return <LoadingScreen label="Loading analytics and reports..." />;

  const chartEntries = Object.entries(summary?.charts || {});
  const donutKeys = chartEntries.filter((_, i) => i % 2 === 0).map(([k]) => k);

  return (
    <div className="page-stack" ref={printRef}>
      <PageHeader
        eyebrow="Reports & Analytics"
        title="Operational Summary"
        description={
          summary?.generatedAt
            ? `Report generated at ${formatDateTime(summary.generatedAt)}`
            : 'High-level counts and workflow distributions across the full regulatory ecosystem.'
        }
        actions={
          <button className="button primary" onClick={handlePrint}>
            🖨 Print / Export
          </button>
        }
      />

      {error ? <div className="feedback-banner error">{error}</div> : null}

      {/* KPI row */}
      <section>
        <div className="section-label">Key Performance Indicators</div>
        <div className="stat-grid">
          {(summary?.cards || []).map((card) => (
            <StatCard key={card.label} label={card.label} value={card.value} accent={card.accent} />
          ))}
        </div>
      </section>

      {/* Charts */}
      {chartEntries.length > 0 && (
        <section>
          <div className="section-label">Status Distribution by Module</div>
          <div className="chart-mosaic">
            {chartEntries.map(([key, values]) =>
              donutKeys.includes(key) ? (
                <DonutBlock key={key} data={values} title={humanise(key)} />
              ) : (
                <BarBlock key={key} data={values} title={humanise(key)} />
              )
            )}
          </div>
        </section>
      )}

      {/* Full data table */}
      <SummaryTable charts={summary?.charts} />

      {/* No charts fallback */}
      {chartEntries.length === 0 && (
        <div className="empty-card narrow" style={{ margin: '0 auto', textAlign: 'center', padding: '3rem' }}>
          <h3>No analytics yet</h3>
          <p>As records are created across the platform, charts and breakdowns will appear here.</p>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
