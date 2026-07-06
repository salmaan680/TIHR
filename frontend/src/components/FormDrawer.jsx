import { useEffect, useRef } from 'react';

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
  const firstInputRef = useRef(null);

  // Focus first input when modal opens; lock body scroll
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
      // Small delay so the element is rendered before focusing
      const t = setTimeout(() => firstInputRef.current?.focus(), 80);
      return () => clearTimeout(t);
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  // Close on Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape' && open) onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(e);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fm-backdrop ${open ? 'fm-backdrop--visible' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal panel */}
      <div
        className={`fm-panel ${open ? 'fm-panel--open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        {/* Sticky header */}
        <div className="fm-header">
          <div className="fm-header__text">
            <span className="fm-eyebrow">Record Form</span>
            <h2 className="fm-title">{title}</h2>
            {subtitle ? <p className="fm-subtitle">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            className="fm-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M1 1l16 16M17 1L1 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Scrollable body */}
        <div className="fm-body">
          <form id="fm-form" className="fm-form" onSubmit={handleSubmit} noValidate>
            <div className="fm-grid">
              {fields.map((field, idx) => {
                const fieldOptions = field.options || optionsMap[field.name] || [];
                const value =
                  field.type === 'checkbox'
                    ? Boolean(values[field.name])
                    : values[field.name] ?? '';
                const isWide =
                  field.type === 'textarea' || field.type === 'checkbox';

                return (
                  <div
                    key={field.name}
                    className={`fm-field${isWide ? ' fm-field--wide' : ''}`}
                  >
                    {field.type !== 'checkbox' && (
                      <label className="fm-label" htmlFor={`fm-${field.name}`}>
                        {field.label}
                        {field.required && <span className="fm-required">*</span>}
                      </label>
                    )}

                    {field.type === 'textarea' ? (
                      <textarea
                        id={`fm-${field.name}`}
                        className="fm-input"
                        value={value}
                        required={field.required}
                        placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                        onChange={(e) => onChange(field.name, e.target.value)}
                        ref={idx === 0 ? firstInputRef : null}
                      />
                    ) : field.type === 'select' || field.type === 'remote-select' ? (
                      <select
                        id={`fm-${field.name}`}
                        className="fm-input fm-select"
                        value={value}
                        required={field.required}
                        onChange={(e) => onChange(field.name, e.target.value)}
                        ref={idx === 0 ? firstInputRef : null}
                      >
                        <option value="">— Select option —</option>
                        {fieldOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    ) : field.type === 'checkbox' ? (
                      <label className="fm-checkbox-row" htmlFor={`fm-${field.name}`}>
                        <span className="fm-toggle-wrap">
                          <input
                            id={`fm-${field.name}`}
                            type="checkbox"
                            className="fm-toggle-input"
                            checked={Boolean(value)}
                            onChange={(e) => onChange(field.name, e.target.checked)}
                          />
                          <span className="fm-toggle-track">
                            <span className="fm-toggle-thumb" />
                          </span>
                        </span>
                        <span className="fm-checkbox-label">{field.label}</span>
                      </label>
                    ) : (
                      <input
                        id={`fm-${field.name}`}
                        type={field.type}
                        className="fm-input"
                        value={value}
                        required={field.required}
                        placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                        onChange={(e) => onChange(field.name, e.target.value)}
                        ref={idx === 0 ? firstInputRef : null}
                      />
                    )}

                    {field.helper ? (
                      <small className="fm-helper">{field.helper}</small>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </form>
        </div>

        {/* Sticky footer */}
        <div className="fm-footer">
          <button type="button" className="fm-btn fm-btn--cancel" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="fm-form"
            className="fm-btn fm-btn--save"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <span className="fm-spinner" aria-hidden="true" />
                Saving…
              </>
            ) : (
              'Save Record'
            )}
          </button>
        </div>
      </div>
    </>
  );
};

export default FormDrawer;
