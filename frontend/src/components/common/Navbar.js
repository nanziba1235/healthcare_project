import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationAPI } from '../../services/api';
import { toast } from 'react-toastify';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const { data } = await notificationAPI.getAll();
        setUnread(data.results?.filter((n) => !n.is_read).length || 0);
      } catch { }
    };
    if (user) fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = async () => {
    await logout();
    toast.info('Logged out.');
    navigate('/login');
  };

  const navLinks = {
    patient: [
      { to: '/dashboard', label: 'Dashboard' },
      { to: '/appointments', label: 'Appointments' },
      { to: '/medical-history', label: 'Medical History' },
      { to: '/prescriptions', label: 'Prescriptions' },
      { to: '/vitals', label: 'Vitals' },
    ],
    doctor: [
      { to: '/dashboard', label: 'Dashboard' },
      { to: '/appointments', label: 'Appointments' },
      { to: '/patients', label: 'Patients' },
      { to: '/prescriptions', label: 'Prescriptions' },
    ],
    admin: [
      { to: '/dashboard', label: 'Dashboard' },
      { to: '/admin/users', label: 'Users' },
      { to: '/appointments', label: 'Appointments' },
      { to: '/patients', label: 'Patients' },
      { to: '/admin/analytics', label: '📊 Analytics' },
    ],
  };

  const links = navLinks[user?.role] || [];

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/dashboard">🏥 HealthCare</Link>
      </div>
      <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
        {links.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className={location.pathname === l.to ? 'active' : ''}
            onClick={() => setMenuOpen(false)}
          >
            {l.label}
          </Link>
        ))}
      </div>
      <div className="navbar-actions">
        <Link to="/notifications" className="notif-btn">
          🔔 {unread > 0 && <span className="badge">{unread}</span>}
        </Link>
        <div className="user-menu">
          <button className="user-btn" onClick={() => setMenuOpen(!menuOpen)}>
            {user?.first_name || user?.username} ▾
          </button>
          <div className="user-dropdown">
            <Link to="/profile">My Profile</Link>
            <button onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
