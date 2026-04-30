import { useEffect, useState } from 'react';

import DataTable from '../components/DataTable';
import LoadingScreen from '../components/LoadingScreen';
import PageHeader from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../services/formatters';
import { ROLES } from '../services/moduleConfig';
import { resourceService } from '../services/resourceService';
import { toPublicFileUrl } from '../services/api';

const adminRoles = [ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER];

const DocumentsPage = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [form, setForm] = useState({
    name: '',
    type: 'general',
    ownerModel: 'Hotel',
    ownerId: '',
    notes: '',
    file: null,
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadDocuments = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await resourceService.list('documents', { limit: 100 });
      setDocuments(response.items || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to load documents.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleUpload = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');

    try {
      const payload = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (value) {
          payload.append(key, value);
        }
      });

      await resourceService.uploadDocument(payload);
      setMessage('Document uploaded successfully.');
      setForm({
        name: '',
        type: 'general',
        ownerModel: 'Hotel',
        ownerId: '',
        notes: '',
        file: null,
      });
      await loadDocuments();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Document upload failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDocumentStatus = async (documentId, status) => {
    try {
      await resourceService.update('documents', documentId, { status });
      setMessage(`Document marked as ${status}.`);
      await loadDocuments();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update document status.');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete document "${item.name}"?`)) {
      return;
    }

    try {
      await resourceService.remove('documents', item._id);
      setMessage('Document deleted successfully.');
      await loadDocuments();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Delete failed.');
    }
  };

  if (loading && !documents.length) {
    return <LoadingScreen label="Loading documents..." />;
  }

  const extraActions = adminRoles.includes(user.role)
    ? [
        {
          label: 'Verify',
          variant: 'success',
          onClick: (row) => handleDocumentStatus(row._id, 'verified'),
        },
        {
          label: 'Reject',
          variant: 'danger',
          onClick: (row) => handleDocumentStatus(row._id, 'rejected'),
        },
      ]
    : [];

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Document Management"
        title="Uploads and Verification"
        description="Upload supporting files and monitor their verification status."
      />

      <div className="split-layout">
        <section className="insight-card">
          <div className="insight-card__header">
            <h2>Upload Document</h2>
            <p>Attach hotel, compliance, licensing, or investment support files.</p>
          </div>

          <form className="drawer-form" onSubmit={handleUpload}>
            <div className="form-grid">
              <label>
                <span>Document Name</span>
                <input
                  type="text"
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                />
              </label>

              <label>
                <span>Type</span>
                <input
                  type="text"
                  value={form.type}
                  onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}
                />
              </label>

              <label>
                <span>Owner Model</span>
                <select
                  value={form.ownerModel}
                  onChange={(event) => setForm((current) => ({ ...current, ownerModel: event.target.value }))}
                >
                  <option value="Hotel">Hotel</option>
                  <option value="Investor">Investor</option>
                  <option value="InvestmentApplication">InvestmentApplication</option>
                  <option value="TourismProject">TourismProject</option>
                  <option value="License">License</option>
                  <option value="Inspection">Inspection</option>
                  <option value="Compliance">Compliance</option>
                  <option value="Incentive">Incentive</option>
                </select>
              </label>

              <label>
                <span>Owner ID</span>
                <input
                  type="text"
                  value={form.ownerId}
                  onChange={(event) => setForm((current) => ({ ...current, ownerId: event.target.value }))}
                />
              </label>

              <label className="span-2">
                <span>Notes</span>
                <textarea
                  value={form.notes}
                  onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
                />
              </label>

              <label className="span-2">
                <span>File</span>
                <input
                  type="file"
                  required
                  onChange={(event) =>
                    setForm((current) => ({ ...current, file: event.target.files?.[0] || null }))
                  }
                />
              </label>
            </div>

            {message ? <div className="feedback-banner success">{message}</div> : null}
            {error ? <div className="feedback-banner error">{error}</div> : null}

            <button type="submit" className="button primary" disabled={submitting}>
              {submitting ? 'Uploading...' : 'Upload Document'}
            </button>
          </form>
        </section>

        <section className="insight-card">
          <div className="insight-card__header">
            <h2>Document Register</h2>
            <p>Browse uploaded files and verify supporting evidence.</p>
          </div>

          <DataTable
            columns={[
              { label: 'Document', render: (row) => row.name },
              { label: 'Type', render: (row) => row.type },
              { label: 'Owner', render: (row) => row.ownerModel || 'N/A' },
              { label: 'Uploaded By', render: (row) => row.uploadedBy?.name || 'Current User' },
              { label: 'Uploaded', render: (row) => formatDateTime(row.createdAt) },
              {
                label: 'File',
                render: (row) => (
                  <a href={toPublicFileUrl(row.path)} target="_blank" rel="noreferrer">
                    Open
                  </a>
                ),
              },
              { label: 'Status', key: 'status', type: 'status' },
            ]}
            rows={documents}
            extraActions={extraActions}
            onDelete={adminRoles.includes(user.role) ? handleDelete : undefined}
            emptyMessage="No documents have been uploaded yet."
          />
        </section>
      </div>
    </div>
  );
};

export default DocumentsPage;
