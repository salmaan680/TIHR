const StatusBadge = ({ value, type = 'status' }) => {
  const normalized =
    type === 'boolean-status'
      ? value
        ? 'active'
        : 'inactive'
      : String(value || 'pending')
          .toLowerCase()
          .replace(/\s+/g, '-');

  const label =
    type === 'boolean-status' ? (value ? 'Active' : 'Inactive') : String(value || 'Pending');

  return <span className={`status-badge ${normalized}`}>{label}</span>;
};

export default StatusBadge;
