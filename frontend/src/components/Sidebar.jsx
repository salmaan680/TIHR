import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { navigationItems, roleLabels } from '../services/moduleConfig';
import './Sidebar.css';

const Sidebar = ({ user, open, onClose }) => {
  const [unreadCount, setUnreadCount] = useState(0);
  const items = navigationItems.filter((item) => item.roles.includes(user.role));

  const fetchNotifications = async () => {
    try {
      const response = await fetch('/api/notifications/unread-count');
      
      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();
      setUnreadCount(data.count || 0);
    } catch (err) {
      // Silent fail for auto-refresh to avoid console spam, 
      // or you could set a 'sync-error' state.
      console.warn('Notification sync paused: ', err.message);
    }
  };

  // Check for new notifications every 30 seconds
  useAutoRefresh(fetchNotifications, 30000);

  useEffect(() => {
    fetchNotifications();
  }, []);

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="sidebar__brand">
        <span className="eyebrow">Tourism Investment</span>
        <h2>Regulation Hub</h2>
        <p>{roleLabels[user.role]}</p>
      </div>

      <nav className="sidebar__nav">
        {items.map((item) => {
          const Icon = Icons[item.icon] || Icons.Circle;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `sidebar__link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <Icon size={20} className="sidebar__icon" />
              <span>{item.label}</span>
              {item.label === 'Notifications' && unreadCount > 0 && (
                <span className="sidebar__badge">{unreadCount}</span>
              )}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
