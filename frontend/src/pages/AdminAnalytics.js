import React, { useState, useEffect } from 'react';
import { appointmentAPI, patientAPI, doctorAPI, authAPI } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#2563eb', '#16a34a', '#d97706', '#dc2626', '#9ca3af'];

const AdminAnalytics = () => {
    const [stats, setStats] = useState({
        totalUsers: 0, totalDoctors: 0, totalPatients: 0,
        totalAppointments: 0, pending: 0, confirmed: 0, completed: 0, cancelled: 0,
    });
    const [appointmentData, setAppointmentData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [users, patients, doctors, appointments] = await Promise.all([
                    authAPI.getUsers(),
                    patientAPI.getAll(),
                    doctorAPI.getAll(),
                    appointmentAPI.getAll(),
                ]);

                const userList = users.data.results || users.data;
                const apptList = appointments.data.results || appointments.data;

                const pending = apptList.filter(a => a.status === 'pending').length;
                const confirmed = apptList.filter(a => a.status === 'confirmed').length;
                const completed = apptList.filter(a => a.status === 'completed').length;
                const cancelled = apptList.filter(a => a.status === 'cancelled').length;

                setStats({
                    totalUsers: userList.length,
                    totalDoctors: (doctors.data.results || doctors.data).length,
                    totalPatients: (patients.data.results || patients.data).length,
                    totalAppointments: apptList.length,
                    pending, confirmed, completed, cancelled,
                });

                setAppointmentData([
                    { name: 'Pending', value: pending },
                    { name: 'Confirmed', value: confirmed },
                    { name: 'Completed', value: completed },
                    { name: 'Cancelled', value: cancelled },
                ]);
            } catch { }
            setLoading(false);
        };
        load();
    }, []);

    if (loading) return <p>Loading analytics...</p>;

    const barData = [
        { name: 'Users', count: stats.totalUsers },
        { name: 'Doctors', count: stats.totalDoctors },
        { name: 'Patients', count: stats.totalPatients },
        { name: 'Appointments', count: stats.totalAppointments },
    ];

    return (
        <div className="page">
            <h2>📊 Analytics & Reports</h2>

            {/* Stat Cards */}
            <div className="stats-grid">
                <div className="stat-card stat-card--blue">
                    <div className="stat-icon">👥</div>
                    <div className="stat-info">
                        <span className="stat-value">{stats.totalUsers}</span>
                        <span className="stat-label">Total Users</span>
                    </div>
                </div>
                <div className="stat-card stat-card--green">
                    <div className="stat-icon">🩺</div>
                    <div className="stat-info">
                        <span className="stat-value">{stats.totalDoctors}</span>
                        <span className="stat-label">Doctors</span>
                    </div>
                </div>
                <div className="stat-card stat-card--yellow">
                    <div className="stat-icon">🧑</div>
                    <div className="stat-info">
                        <span className="stat-value">{stats.totalPatients}</span>
                        <span className="stat-label">Patients</span>
                    </div>
                </div>
                <div className="stat-card stat-card--gray">
                    <div className="stat-icon">📅</div>
                    <div className="stat-info">
                        <span className="stat-value">{stats.totalAppointments}</span>
                        <span className="stat-label">Appointments</span>
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className="card chart-card">
                    <h3>System Overview</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={barData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="card chart-card">
                    <h3>Appointment Status</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                            <Pie data={appointmentData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                                {appointmentData.map((_, index) => (
                                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Summary Table */}
            <div className="card">
                <h3>Appointment Summary</h3>
                <table className="data-table">
                    <thead>
                        <tr><th>Status</th><th>Count</th><th>Percentage</th></tr>
                    </thead>
                    <tbody>
                        {appointmentData.map((row) => (
                            <tr key={row.name}>
                                <td><span className={`status-badge status--${row.name.toLowerCase()}`}>{row.name}</span></td>
                                <td>{row.value}</td>
                                <td>{stats.totalAppointments > 0 ? ((row.value / stats.totalAppointments) * 100).toFixed(1) : 0}%</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminAnalytics;