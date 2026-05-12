import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const PALETTE = [
  '#0d9488', '#0891b2', '#26845d', '#c46c1c',
  '#b53d37', '#7c3aed', '#db2777', '#ea580c',
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip">
        <span className="chart-tooltip__label">{label}</span>
        <strong className="chart-tooltip__value">{payload[0].value}</strong>
      </div>
    );
  }
  return null;
};

const BarChartWidget = ({ data, title }) => {
  const entries = Object.entries(data || {}).map(([name, value], i) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, ' '),
    value: Number(value),
    fill: PALETTE[i % PALETTE.length],
  }));

  if (!entries.length) {
    return (
      <div className="chart-widget">
        <h3 className="chart-widget__title">{title}</h3>
        <div className="chart-empty">No data yet</div>
      </div>
    );
  }

  return (
    <div className="chart-widget">
      <div className="chart-widget__header">
        <h3 className="chart-widget__title">{title}</h3>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={entries} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(13,148,136,0.08)" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: 'var(--muted)' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'var(--muted)' }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(13,148,136,0.05)' }} />
          <Bar dataKey="value" radius={[8, 8, 0, 0]}>
            {entries.map((entry, i) => (
              <Cell key={i} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BarChartWidget;
