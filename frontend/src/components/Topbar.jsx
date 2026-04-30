import { Link } from 'react-router-dom';

import { roleLabels } from '../services/moduleConfig';

const Topbar = ({ user, onMenuToggle, onLogout }) => (
  <header className="topbar">
    <button type="button" className="icon-button mobile-only" onClick={onMenuToggle}>
      Menu
    </button>

    <div className="topbar__identity">
      <span className="eyebrow">Operations Console</span>
      <strong>{user.name}</strong>
      <small>{roleLabels[user.role]}</small>
    </div>

    <div className="topbar__actions">
      <Link to="/notifications" className="button ghost">
        Notifications
      </Link>
      <button type="button" className="button secondary" onClick={onLogout}>
        Logout
      </button>
    </div>
  </header>
);

export default Topbar;
