import { startTransition, useDeferredValue, useEffect, useState } from 'react';
import { Download, Printer, Search } from 'lucide-react';

import DataTable from '../components/DataTable';
import FormDrawer from '../components/FormDrawer';
import LoadingScreen from '../components/LoadingScreen';
import PageHeader from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import { moduleDefinitions, ROLES } from '../services/moduleConfig';
import { resourceService } from '../services/resourceService';
import { toInputDate, toInputDateTime } from '../services/formatters';

const adminRoles = [ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER];
const manageRolesByModule = {
  users: adminRoles,
  investors: [...adminRoles, ROLES.INVESTOR],
  applications: [...adminRoles, ROLES.INVESTOR],
  projects: [...adminRoles, ROLES.INVESTOR],
  hotels: [...adminRoles, ROLES.HOTEL_OWNER],
  'hotel-categories': adminRoles,
  licenses: adminRoles,
  inspections: [...adminRoles, ROLES.INSPECTOR],
  compliance: [...adminRoles, ROLES.INSPECTOR],
  incentives: adminRoles,
};

const deleteRolesByModule = {
  users: adminRoles,
  investors: [...adminRoles, ROLES.INVESTOR],
  applications: [...adminRoles, ROLES.INVESTOR],
  projects: [...adminRoles, ROLES.INVESTOR],
  hotels: [...adminRoles, ROLES.HOTEL_OWNER],
  'hotel-categories': adminRoles,
  licenses: adminRoles,
  inspections: adminRoles,
  compliance: adminRoles,
  incentives: adminRoles,
};

const buildFormValues = (fields, record = {}) =>
  fields.reduce((acc, field) => {
    const value = record[field.name];

    if (field.type === 'remote-select') {
      acc[field.name] = value?._id || value || '';
      return acc;
    }

    if (field.type === 'tags') {
      acc[field.name] = Array.isArray(value) ? value.join(', ') : value || '';
      return acc;
    }

    if (field.type === 'checkbox') {
      acc[field.name] = Boolean(value);
      return acc;
    }

    if (field.type === 'date') {
      acc[field.name] = toInputDate(value);
      return acc;
    }

    if (field.type === 'datetime-local') {
      acc[field.name] = toInputDateTime(value);
      return acc;
    }

    acc[field.name] = value ?? '';
    return acc;
  }, {});

const buildPayload = (fields, values, isEditing) => {
  const payload = {};

  fields.forEach((field) => {
    let value = values[field.name];

    if (field.type === 'password' && isEditing && !value) {
      return;
    }

    if (field.type === 'tags') {
      payload[field.name] = value
        ? value
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean)
        : [];
      return;
    }

    if (field.type === 'number') {
      payload[field.name] = value === '' ? 0 : Number(value);
      return;
    }

    if (field.type === 'checkbox') {
      payload[field.name] = Boolean(value);
      return;
    }

    if (field.type === 'date' || field.type === 'datetime-local') {
      if (value) {
        payload[field.name] = value;
      }
      return;
    }

    if (value !== '') {
      payload[field.name] = value;
    }
  });

  return payload;
};

const ModulePage = ({ moduleKey }) => {
  const module = moduleDefinitions[moduleKey];
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formValues, setFormValues] = useState({});
  const [optionsMap, setOptionsMap] = useState({});
  const deferredSearch = useDeferredValue(search);

  const canManage = manageRolesByModule[moduleKey]?.includes(user.role);
  const canDelete = deleteRolesByModule[moduleKey]?.includes(user.role);
  const visibleFields = module.fields.filter((field) => !(field.hiddenRoles || []).includes(user.role));

  const loadItems = async () => {
    setLoading(true);
    setError('');

    try {
      console.log(`[ModulePage] Fetching items for resource: "${module.resource}"...`);
      const data = await resourceService.list(module.resource, {
        search: deferredSearch || undefined,
        status: status === 'all' ? undefined : status,
        limit: 100,
      });

      console.log(`[ModulePage] Successfully loaded ${data.items?.length || 0} items for resource: "${module.resource}"`);
      startTransition(() => {
        setItems(data.items || []);
      });
    } catch (requestError) {
      console.error(`[ModulePage] Failed to load items for resource: "${module.resource}":`, requestError);
      setError(requestError.response?.data?.message || `Failed to load ${module.title.toLowerCase()}.`);
    } finally {
      setLoading(false);
    }
  };

  const loadRemoteOptions = async () => {
    const remoteFields = visibleFields.filter((field) => field.type === 'remote-select');

    if (!remoteFields.length) {
      setOptionsMap({});
      return;
    }

    try {
      console.log(`[ModulePage] Fetching remote options for fields:`, remoteFields.map(f => f.name));
      const optionEntries = await Promise.all(
        remoteFields.map(async (field) => {
          const response = await resourceService.list(field.resource, {
            limit: 100,
            ...(field.query || {}),
          });

          const options = (response.items || []).map((item) => ({
            label: field.optionLabel(item),
            value: item._id,
          }));

          return [field.name, options];
        }),
      );

      setOptionsMap(Object.fromEntries(optionEntries));
    } catch (requestError) {
      console.error(`[ModulePage] Failed to load remote options:`, requestError);
      setError(requestError.response?.data?.message || 'Failed to load related options.');
    }
  };

  useEffect(() => {
    loadItems();
  }, [moduleKey, deferredSearch, status]);

  useEffect(() => {
    loadRemoteOptions();
    setFormValues(buildFormValues(visibleFields));
    setEditingItem(null);
    setDrawerOpen(false);
    setMessage('');
  }, [moduleKey, user.role]);

  const openCreate = () => {
    setEditingItem(null);
    setFormValues(buildFormValues(visibleFields));
    setDrawerOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setFormValues(buildFormValues(visibleFields, item));
    setDrawerOpen(true);
  };

  const handleFieldChange = (name, value) => {
    setFormValues((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');

    try {
      const payload = buildPayload(visibleFields, formValues, Boolean(editingItem));
      console.log(`[ModulePage] Submitting payload for resource "${module.resource}" (editing: ${Boolean(editingItem)}):`, payload);

      if (editingItem) {
        const response = await resourceService.update(module.resource, editingItem._id, payload);
        console.log(`[ModulePage] Update response:`, response);
        setMessage('Record updated successfully.');
      } else {
        const response = await resourceService.create(module.resource, payload);
        console.log(`[ModulePage] Create response:`, response);
        setMessage('Record created successfully.');
      }

      setDrawerOpen(false);
      setEditingItem(null);
      setFormValues(buildFormValues(visibleFields));
      console.log(`[ModulePage] Reloading items after save...`);
      await loadItems();
    } catch (requestError) {
      console.error(`[ModulePage] Submit failed:`, requestError);
      setError(requestError.response?.data?.message || 'Unable to save this record.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete ${module.title.toLowerCase()} record "${item.name || item.projectTitle || item.organizationName || item.email}"?`)) {
      return;
    }

    try {
      console.log(`[ModulePage] Deleting item with ID: "${item._id}" from resource: "${module.resource}"...`);
      await resourceService.remove(module.resource, item._id);
      setMessage('Record deleted successfully.');
      console.log(`[ModulePage] Reloading items after delete...`);
      await loadItems();
    } catch (requestError) {
      console.error(`[ModulePage] Delete failed:`, requestError);
      setError(requestError.response?.data?.message || 'Delete action failed.');
    }
  };

  const handleApplicationStatus = async (item, nextStatus) => {
    try {
      await resourceService.updateApplicationStatus(item._id, {
        status: nextStatus,
        reviewNotes: `Updated via dashboard action to ${nextStatus}.`,
      });
      setMessage(`Application moved to ${nextStatus}.`);
      await loadItems();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Status update failed.');
    }
  };

  const exportToCSV = () => {
    if (!items.length) return;
    const headers = module.columns.map((col) => col.label).join(',');
    const rows = items.map((row) => {
      return module.columns
        .map((col) => {
          let val = col.key ? row[col.key] : '';
          if (val === null || val === undefined) val = '';
          if (typeof val === 'string') val = val.replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(',');
    });
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${module.title.toLowerCase()}_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => {
    window.print();
  };

  const extraActions =
    moduleKey === 'applications' && module.quickStatusRoles.includes(user.role)
      ? [
          {
            label: 'Review',
            variant: 'warning',
            onClick: (row) => handleApplicationStatus(row, 'under-review'),
          },
          {
            label: 'Approve',
            variant: 'success',
            onClick: (row) => handleApplicationStatus(row, 'approved'),
          },
          {
            label: 'Reject',
            variant: 'danger',
            onClick: (row) => handleApplicationStatus(row, 'rejected'),
          },
        ]
      : [];

  if (loading && !items.length) {
    return <LoadingScreen label={`Loading ${module.title.toLowerCase()}...`} />;
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="CRUD Workspace"
        title={module.title}
        description={module.description}
        actions={
          canManage ? (
            <button type="button" className="button primary" onClick={openCreate}>
              {module.createLabel}
            </button>
          ) : null
        }
      />

      <div className="toolbar">
        <div className="toolbar__field">
          <span>Search</span>
          <div className="toolbar__search-wrapper">
            <span className="toolbar__search-icon-container">
              <Search size={16} />
            </span>
            <input
              type="search"
              className="toolbar__search-input"
              value={search}
              placeholder={`Search ${module.title.toLowerCase()}...`}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="toolbar__field">
          <span>Status</span>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="all">All statuses</option>
            {(module.statusOptions || []).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="toolbar__actions" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: 'auto' }}>
          <button type="button" className="button secondary" onClick={exportToCSV} title="Export CSV" style={{ padding: '0.8rem' }}>
            <Download size={18} />
          </button>
          <button type="button" className="button secondary" onClick={exportToPDF} title="Print / PDF" style={{ padding: '0.8rem' }}>
            <Printer size={18} />
          </button>
        </div>
      </div>

      {message ? <div className="feedback-banner success">{message}</div> : null}
      {error ? <div className="feedback-banner error">{error}</div> : null}

      <DataTable
        columns={module.columns}
        rows={items}
        onEdit={canManage ? openEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        extraActions={extraActions}
        emptyMessage={`No ${module.title.toLowerCase()} records match your current filters.`}
        showAvatar={moduleKey === 'users'}
      />

      <FormDrawer
        open={drawerOpen}
        title={editingItem ? `Edit ${module.title}` : module.createLabel}
        subtitle={editingItem ? 'Update the selected record details.' : 'Complete the required fields to create a new record.'}
        fields={visibleFields}
        values={formValues}
        onChange={handleFieldChange}
        onSubmit={handleSubmit}
        onClose={() => setDrawerOpen(false)}
        optionsMap={optionsMap}
        submitting={submitting}
      />
    </div>
  );
};

export default ModulePage;
