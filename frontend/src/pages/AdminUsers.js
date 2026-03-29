import React, { useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import { toast } from 'react-toastify';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      const { data } = await authAPI.getUsers(params);
      setUsers(data.results || data);
    } catch { toast.error('Failed to load users.'); }
    setLoading(false);
  };

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [search, roleFilter]);

  const toggleActive = async (user) => {
    try {
      await authAPI.updateProfile({ is_active: !user.is_active });
      toast.success(`User ${user.is_active ? 'deactivated' : 'activated'}.`);
      load();
    } catch { toast.error('Failed to update user.'); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>User Management</h2>
        <div className="header-actions">
          <input
            className="search-input"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="filter-select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">All Roles</option>
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      {loading ? <p>Loading...</p> : users.length === 0 ? (
        <p className="empty-state">No users found.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.first_name} {u.last_name}</td>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td><span className={`status-badge status--${u.role === 'admin' ? 'confirmed' : u.role === 'doctor' ? 'pending' : 'completed'}`}>{u.role}</span></td>
                <td><span className={`status-badge status--${u.is_active ? 'confirmed' : 'cancelled'}`}>{u.is_active ? 'Active' : 'Inactive'}</span></td>
                <td>{new Date(u.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminUsers;
