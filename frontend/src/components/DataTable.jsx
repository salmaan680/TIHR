import { useState } from 'react';
import {
  Eye,
  CheckCircle,
  XCircle,
  Pencil,
  Trash2,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import StatusBadge from './StatusBadge';

const PAGE_SIZE = 10;

// Generate avatar initials + a deterministic color from the name
const getAvatarProps = (name = '') => {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
  const colors = [
    ['#0d9488', '#ccfbf1'],
    ['#0284c7', '#e0f2fe'],
    ['#7c3aed', '#ede9fe'],
    ['#b45309', '#fef3c7'],
    ['#be185d', '#fce7f3'],
    ['#065f46', '#d1fae5'],
    ['#1d4ed8', '#dbeafe'],
    ['#9a3412', '#ffedd5'],
  ];
  const idx = name.charCodeAt(0) % colors.length;
  return { initials, bg: colors[idx][1], fg: colors[idx][0] };
};

const Avatar = ({ name }) => {
  const { initials, bg, fg } = getAvatarProps(name);
  return (
    <span
      className="dt-avatar"
      style={{ background: bg, color: fg }}
      aria-hidden="true"
    >
      {initials || '?'}
    </span>
  );
};

const SortIcon = ({ dir }) => {
  if (dir === 'asc') return <ChevronUp size={13} className="dt-sort-icon active" />;
  if (dir === 'desc') return <ChevronDown size={13} className="dt-sort-icon active" />;
  return <ChevronsUpDown size={13} className="dt-sort-icon" />;
};

const DataTable = ({
  columns,
  rows,
  onEdit,
  onDelete,
  extraActions = [],
  emptyMessage = 'No records found.',
  showAvatar = false,   // set true for user-type tables
}) => {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);

  if (!rows.length) {
    return (
      <div className="empty-card">
        <h3>Nothing to show yet</h3>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  // Sorting
  const handleSort = (col) => {
    if (!col.key && !col.label) return;
    const key = col.key || col.label;
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const sorted = [...rows].sort((a, b) => {
    if (!sortKey) return 0;
    const col = columns.find((c) => (c.key || c.label) === sortKey);
    const aVal = col?.key ? a[col.key] : col?.render?.(a) ?? '';
    const bVal = col?.key ? b[col.key] : col?.render?.(b) ?? '';
    const cmp = String(aVal ?? '').localeCompare(String(bVal ?? ''), undefined, { numeric: true });
    return sortDir === 'asc' ? cmp : -cmp;
  });

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="dt-shell">
      <div className="dt-scroll">
        <table className="dt-table">
          <thead>
            <tr>
              {columns.map((col) => {
                const key = col.key || col.label;
                const dir = sortKey === key ? sortDir : null;
                return (
                  <th
                    key={col.label}
                    className={`dt-th ${col.label === 'Name' ? 'dt-th--wide' : ''} ${col.label === 'Email' ? 'dt-th--wide' : ''} ${col.label === 'Status' || col.label === 'Actions' ? 'dt-th--narrow dt-th--center' : ''}`}
                    onClick={() => handleSort(col)}
                    style={{ cursor: 'pointer', userSelect: 'none' }}
                  >
                    <span className="dt-th-inner">
                      {col.label}
                      <SortIcon dir={dir} />
                    </span>
                  </th>
                );
              })}
              <th className="dt-th dt-th--narrow dt-th--center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((row, rowIdx) => (
              <tr
                key={row._id}
                className={`dt-row ${rowIdx % 2 === 0 ? 'dt-row--even' : 'dt-row--odd'}`}
              >
                {columns.map((col, colIdx) => {
                  const rawValue = col.key ? row[col.key] : undefined;
                  const isStatus = col.type === 'status' || col.type === 'boolean-status';
                  const isName = colIdx === 0;

                  return (
                    <td
                      key={`${row._id}-${col.label}`}
                      className={`dt-td ${isStatus ? 'dt-td--center' : ''}`}
                    >
                      {isName && showAvatar ? (
                        <span className="dt-name-cell">
                          <Avatar name={col.render?.(row) ?? rawValue ?? ''} />
                          <span className="dt-name-text">{col.render?.(row) ?? rawValue ?? 'N/A'}</span>
                        </span>
                      ) : isStatus ? (
                        <StatusBadge value={rawValue} type={col.type} />
                      ) : col.label === 'Role' ? (
                        <span className="dt-role-badge">
                          {col.render?.(row) ?? rawValue ?? 'N/A'}
                        </span>
                      ) : (
                        col.render?.(row) ?? rawValue ?? 'N/A'
                      )}
                    </td>
                  );
                })}
                <td className="dt-td dt-td--center">
                  <div className="dt-actions">
                    {extraActions.map((action) => {
                      let Icon = null;
                      if (action.label === 'Review') Icon = Eye;
                      else if (action.label === 'Approve') Icon = CheckCircle;
                      else if (action.label === 'Reject') Icon = XCircle;
                      return (
                        <button
                          key={action.label}
                          type="button"
                          className={`dt-icon-btn dt-icon-btn--${action.variant || 'default'}`}
                          onClick={() => action.onClick(row)}
                          aria-label={action.label}
                          data-tooltip={action.label}
                        >
                          {Icon ? <Icon size={14} /> : action.label}
                        </button>
                      );
                    })}
                    {onEdit ? (
                      <button
                        type="button"
                        className="dt-icon-btn dt-icon-btn--edit"
                        onClick={() => onEdit(row)}
                        aria-label="Edit"
                        data-tooltip="Edit"
                      >
                        <Pencil size={14} />
                      </button>
                    ) : null}
                    {onDelete ? (
                      <button
                        type="button"
                        className="dt-icon-btn dt-icon-btn--danger"
                        onClick={() => onDelete(row)}
                        aria-label="Delete"
                        data-tooltip="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="dt-pagination">
        <span className="dt-pagination__info">
          Showing {Math.min((page - 1) * PAGE_SIZE + 1, rows.length)}–{Math.min(page * PAGE_SIZE, rows.length)} of {rows.length} records
        </span>
        <div className="dt-pagination__controls">
          <button
            type="button"
            className="dt-page-btn"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            title="Previous page"
          >
            <ChevronLeft size={16} />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
            .reduce((acc, p, idx, arr) => {
              if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
              acc.push(p);
              return acc;
            }, [])
            .map((item, idx) =>
              item === '...' ? (
                <span key={`ellipsis-${idx}`} className="dt-page-ellipsis">…</span>
              ) : (
                <button
                  key={item}
                  type="button"
                  className={`dt-page-btn ${page === item ? 'dt-page-btn--active' : ''}`}
                  onClick={() => setPage(item)}
                >
                  {item}
                </button>
              )
            )}
          <button
            type="button"
            className="dt-page-btn"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            title="Next page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DataTable;
