import { useEffect, useState } from 'react';

import LoadingScreen from '../components/LoadingScreen';
import PageHeader from '../components/PageHeader';
import { resourceService } from '../services/resourceService';
import { formatDateTime } from '../services/formatters';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadNotifications = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await resourceService.getNotifications();
      setNotifications(response.items || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await resourceService.markNotificationRead(id);
      setMessage('Notification marked as read.');
      await loadNotifications();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update notification.');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await resourceService.markAllNotificationsRead();
      setMessage('All notifications marked as read.');
      await loadNotifications();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update notifications.');
    }
  };

  if (loading) {
    return <LoadingScreen label="Loading notifications..." />;
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Notification Center"
        title="Alerts and Workflow Updates"
        description="Review recent approvals, inspections, compliance changes, and license events."
        actions={
          <button type="button" className="button secondary" onClick={handleMarkAllRead}>
            Mark All Read
          </button>
        }
      />

      {message ? <div className="feedback-banner success">{message}</div> : null}
      {error ? <div className="feedback-banner error">{error}</div> : null}

      {notifications.length ? (
        <div className="notification-list">
          {notifications.map((item) => (
            <article key={item._id} className={`notification-item ${item.status}`}>
              <div>
                <strong>{item.title}</strong>
                <p>{item.message}</p>
              </div>
              <div className="notification-item__meta">
                <small>{formatDateTime(item.createdAt)}</small>
                {item.status === 'unread' ? (
                  <button type="button" className="table-link" onClick={() => handleMarkRead(item._id)}>
                    Mark read
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-card">
          <h3>No notifications</h3>
          <p>Your alert inbox is currently empty.</p>
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
