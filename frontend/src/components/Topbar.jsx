import { Link } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { roleLabels } from '../services/moduleConfig';

const Topbar = ({ user, onMenuToggle, onLogout }) => (
  <header className="topbar">
    <div className="topbar__left" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
      <button type="button" className="icon-button" onClick={onMenuToggle}>
        <Icons.Menu size={20} />
      </button>

      <div className="topbar__search">
        <Icons.Search size={18} className="search-icon" />
        <input type="text" placeholder="Search anything..." />
        <span className="search-shortcut">Ctrl + K</span>
      </div>
    </div>

    <div className="topbar__actions">
      <button className="icon-button round">
        <Icons.Search size={18} />
      </button>
      
      <button className="icon-button round with-badge">
        <Icons.Bell size={18} />
        <span className="badge">4</span>
      </button>
      
      <button className="icon-button round with-badge">
        <Icons.Mail size={18} />
        <span className="badge">2</span>
      </button>
      
      <div className="topbar__profile" onClick={onLogout} style={{ cursor: 'pointer' }}>
        <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=0D9488&color=fff`} alt={user.name} className="profile-img" />
        <div className="profile-info">
          <strong>{user.name}</strong>
          <small>{roleLabels[user.role] || 'Administrator'}</small>
        </div>
      </div>
    </div>
  </header>
);

export default Topbar;
