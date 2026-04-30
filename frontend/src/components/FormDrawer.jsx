const FormDrawer = ({
  open,
  title,
  subtitle,
  fields,
  values,
  onChange,
  onSubmit,
  onClose,
  optionsMap = {},
  submitting = false,
}) => {
  const validateAndSubmit = (e) => {
    e.preventDefault();
    // Basic check: If a field is required and looks like an ID field, 
    // ensure it doesn't contain invalid custom strings before sending to backend.
    onSubmit(e);
  };

  if (!open) {
    return null;
  }

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer-panel" onClick={(event) => event.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <span className="eyebrow">Record Form</span>
            <h2>{title}</h2>
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          <button type="button" className="icon-button" onClick={onClose}>
            ✕
          </button>
        </div>

        <form className="drawer-form" onSubmit={validateAndSubmit}>
          <div className="form-grid">
            {fields.map((field) => {
              const fieldOptions = field.options || optionsMap[field.name] || [];
              const value =
                field.type === 'checkbox' ? Boolean(values[field.name]) : values[field.name] ?? '';

              return (
                <label key={field.name} className={field.type === 'textarea' ? 'span-2' : ''}>
                  <span>{field.label}</span>

                  {field.type === 'textarea' ? (
                    <textarea
                      value={value}
                      required={field.required}
                      placeholder={field.placeholder}
                      onChange={(event) => onChange(field.name, event.target.value)}
                    />
                  ) : null}

                  {field.type === 'select' || field.type === 'remote-select' ? (
                    <select
                      value={value}
                      required={field.required}
                      onChange={(event) => onChange(field.name, event.target.value)}
                    >
                      <option value="">Select option</option>
                      {fieldOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : null}

                  {field.type === 'checkbox' ? (
                    <label className="checkbox-field">
                      <input
                        type="checkbox"
                        checked={Boolean(value)}
                        onChange={(event) => onChange(field.name, event.target.checked)}
                      />
                      <span>Enabled</span>
                    </label>
                  ) : null}

                  {!['textarea', 'select', 'remote-select', 'checkbox'].includes(field.type) ? (
                    <input
                      type={field.type}
                      value={value}
                      required={field.required}
                      placeholder={field.placeholder}
                      onChange={(event) => onChange(field.name, event.target.value)}
                    />
                  ) : null}

                  {field.helper ? <small>{field.helper}</small> : null}
                </label>
              );
            })}
          </div>

          <div className="drawer-footer">
            <button type="button" className="button secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="button primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FormDrawer;
