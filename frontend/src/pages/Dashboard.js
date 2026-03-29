import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { appointmentAPI, patientAPI, doctorAPI } from '../services/api';
import { format } from 'date-fns';

const StatCard = ({ label, value, icon, color }) => (
  <div className={`stat-card stat-card--${color}`}>
    <div className="stat-icon">{icon}</div>
    <div className="stat-info">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await appointmentAPI.getAll({ page_size: 5 });
        const list = data.results || data;
        setAppointments(list.slice(0, 5));

        const total = list.length;
        const pending = list.filter((a) => a.status === 'pending').length;
        const confirmed = list.filter((a) => a.status === 'confirmed').length;
        const completed = list.filter((a) => a.status === 'completed').length;
        setStats({ total, pending, confirmed, completed });
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div className="page-loading">Loading dashboard...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h2>Welcome, {user.first_name || user.username} 👋</h2>
        <p className="role-badge role-badge--{user.role}">{user.role.toUpperCase()}</p>
      </div>

      <div className="stats-grid">
        <StatCard label="Total Appointments" value={stats.total || 0} icon="📅" color="blue" />
        <StatCard label="Pending" value={stats.pending || 0} icon="⏳" color="yellow" />
        <StatCard label="Confirmed" value={stats.confirmed || 0} icon="✅" color="green" />
        <StatCard label="Completed" value={stats.completed || 0} icon="🏁" color="gray" />
      </div>

      <div className="section">
        <h3>Recent Appointments</h3>
        {appointments.length === 0 ? (
          <p className="empty-state">No appointments yet.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                {user.role === 'patient' && <th>Doctor</th>}
                {user.role === 'doctor' && <th>Patient</th>}
                {user.role === 'admin' && <><th>Patient</th><th>Doctor</th></>}
                <th>Date</th>
                <th>Time</th>
                <th>Type</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.id}>
                  {user.role === 'patient' && <td>{a.doctor_name}</td>}
                  {user.role === 'doctor' && <td>{a.patient_name}</td>}
                  {user.role === 'admin' && <><td>{a.patient_name}</td><td>{a.doctor_name}</td></>}
                  <td>{format(new Date(a.appointment_date), 'MMM dd, yyyy')}</td>
                  <td>{a.appointment_time}</td>
                  <td>{a.appointment_type}</td>
                  <td><span className={`status-badge status--${a.status}`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
