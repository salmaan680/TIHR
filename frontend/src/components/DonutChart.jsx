import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

const PALETTE = [
  '#0d9488', '#0891b2', '#26845d', '#c46c1c',
  '#b53d37', '#7c3aed', '#db2777', '#ea580c',
];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const item = payload[0];
    return (
      <div className="chart-tooltip">
        <span className="chart-tooltip__label">{item.name}</span>
        <strong className="chart-tooltip__value">{item.value}</strong>
      </div>
    );
  }
  return null;
};

const DonutChart = ({ data, title }) => {
  const entries = Object.entries(data || {}).map(([name, value], i) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, ' '),
    value: Number(value),
    fill: PALETTE[i % PALETTE.length],
  }));

  const total = entries.reduce((s, e) => s + e.value, 0);

  if (!entries.length || total === 0) {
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
        <span className="chart-widget__total">{total} total</span>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={entries}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={3}
            dataKey="value"
            strokeWidth={0}
          >
            {entries.map((entry, i) => (
              <Cell key={i} fill={entry.fill} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => (
              <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DonutChart;
