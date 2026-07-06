import * as Icons from 'lucide-react';

const iconMap = {
  Users: 'Users',
  Investors: 'User',
  Applications: 'FileText',
  Hotels: 'Building',
  Licenses: 'ShieldCheck',
  Inspections: 'ClipboardCheck',
  'Compliance Cases': 'ShieldAlert',
  'Unread Alerts': 'Bell',
  'Registered Hotels': 'Building',
  'Completed Reports': 'CheckCircle',
  'Pending Reviews': 'Clock',
  'Investor Profile': 'User',
  Projects: 'Folder',
  Documents: 'Files'
};

const trendMap = {
  Users: { value: '+12%', text: 'this month', color: 'success' },
  Investors: { value: '+8%', text: 'this month', color: 'success' },
  Applications: { value: '-5%', text: 'this month', color: 'danger' },
  Hotels: { value: '+0%', text: 'this month', color: 'success' },
  Licenses: { value: '+0%', text: 'this month', color: 'success' },
  Inspections: { value: '+15%', text: 'this month', color: 'success' },
  'Compliance Cases': { value: '+10%', text: 'this month', color: 'success' },
  'Unread Alerts': { value: '', text: 'No new alerts', color: 'muted' },
};

const StatCard = ({ label, value, accent = 'primary' }) => {
  const IconComponent = Icons[iconMap[label]] || Icons.Activity;
  const trend = trendMap[label] || { value: '+5%', text: 'this month', color: 'success' };
  
  return (
    <div className={`stat-card ${accent}`}>
      <div className="stat-card__top">
        <div className={`stat-card__icon-wrapper ${accent}`}>
          <IconComponent size={20} />
        </div>
        <span className="stat-card__label">{label}</span>
      </div>
      <div className="stat-card__value">{value}</div>
      <div className="stat-card__trend">
        {trend.value && <span className={`trend-value ${trend.color}`}>{trend.value}</span>}
        <span className="trend-text">{trend.text}</span>
      </div>
    </div>
  );
};

export default StatCard;
