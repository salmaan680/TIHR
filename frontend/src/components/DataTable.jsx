import StatusBadge from './StatusBadge';

const DataTable = ({
  columns,
  rows,
  onEdit,
  onDelete,
  extraActions = [],
  emptyMessage = 'No records found.',
}) => {
  if (!rows.length) {
    return (
      <div className="empty-card">
        <h3>Nothing to show yet</h3>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="table-shell">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.label}>{column.label}</th>
            ))}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row._id}>
              {columns.map((column) => {
                const rawValue = column.key ? row[column.key] : undefined;

                return (
                  <td key={`${row._id}-${column.label}`}>
                    {column.type === 'status' || column.type === 'boolean-status' ? (
                      <StatusBadge value={rawValue} type={column.type} />
                    ) : (
                      column.render?.(row) ?? rawValue ?? 'N/A'
                    )}
                  </td>
                );
              })}
              <td>
                <div className="table-actions">
                  {extraActions.map((action) => (
                    <button
                      key={action.label}
                      type="button"
                      className={`table-link ${action.variant || ''}`}
                      onClick={() => action.onClick(row)}
                    >
                      {action.label}
                    </button>
                  ))}
                  {onEdit ? (
                    <button type="button" className="table-link" onClick={() => onEdit(row)}>
                      Edit
                    </button>
                  ) : null}
                  {onDelete ? (
                    <button type="button" className="table-link danger" onClick={() => onDelete(row)}>
                      Delete
                    </button>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
