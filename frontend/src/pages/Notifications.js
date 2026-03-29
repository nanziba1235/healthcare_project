import React, { useState, useEffect } from 'react';
import { notificationAPI } from '../services/api';
import { format } from 'date-fns';
import { toast } from 'react-toastify';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data } = await notificationAPI.getAll();
      setNotifications(data.results || data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const markRead = async (id) => {
    await notificationAPI.markRead(id);
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
  };

  const markAllRead = async () => {
    await notificationAPI.markAllRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    toast.success('All marked as read.');
  };

  const deleteNotif = async (id) => {
    await notificationAPI.delete(id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const typeIcon = { appointment: '📅', prescription: '💊', lab_result: '🧪', reminder: '⏰', system: '🔔' };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Notifications</h2>
        {notifications.some((n) => !n.is_read) && (
          <button className="btn btn-secondary" onClick={markAllRead}>Mark All Read</button>
        )}
      </div>
      {loading ? <p>Loading...</p> : notifications.length === 0 ? (
        <p className="empty-state">No notifications.</p>
      ) : (
        <div className="card-list">
          {notifications.map((n) => (
            <div key={n.id} className={`notif-item ${!n.is_read ? 'notif-unread' : ''}`}>
              <span className="notif-icon">{typeIcon[n.notification_type] || '🔔'}</span>
              <div className="notif-body">
                <strong>{n.title}</strong>
                <p>{n.message}</p>
                <small>{format(new Date(n.created_at), 'MMM dd, yyyy HH:mm')}</small>
              </div>
              <div className="notif-actions">
                {!n.is_read && <button className="btn btn-sm btn-secondary" onClick={() => markRead(n.id)}>Mark Read</button>}
                <button className="btn btn-sm btn-danger" onClick={() => deleteNotif(n.id)}>🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
