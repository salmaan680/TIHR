import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { navigationItems, roleLabels } from '../services/moduleConfig';
import './Sidebar.css';

const Sidebar = ({ user, open, collapsed, onClose }) => {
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
    <aside className={`sidebar ${open ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar__brand">
        <div className="brand-logo">
          <Icons.Palmtree className="brand-icon" size={24} />
        </div>
        <div className="brand-text">
          <span className="brand-title">Tourism Investment</span>
          <span className="brand-subtitle">Regulation Hub</span>
        </div>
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
              title={collapsed ? item.label : undefined}
            >
              <Icon size={18} className="sidebar__icon" />
              <span className="link-text">{item.label}</span>
              {item.label === 'Notifications' && unreadCount > 0 && (
                <span className="sidebar__badge">{unreadCount}</span>
              )}
            </NavLink>
          );
        })}
      </nav>
      
      <div className="sidebar__footer">
        <div className="user-profile" title={collapsed ? user?.name : undefined}>
          <div className="user-avatar">{user?.name?.substring(0, 2).toUpperCase() || 'SA'}</div>
          <div className="user-details">
            <span className="user-name">{user?.name || 'Super Admin'}</span>
            <span className="user-role">{roleLabels[user?.role] || 'Administrator'}</span>
          </div>
          <Icons.ChevronRight size={16} className="user-chevron" />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
