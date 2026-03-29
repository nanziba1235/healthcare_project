import React, { useState, useEffect } from 'react';
import { appointmentAPI, doctorAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { toast } from 'react-toastify';

const Appointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('');

  // Book form
  const [form, setForm] = useState({
    doctor: '', appointment_date: '', appointment_time: '',
    appointment_type: 'in_person', reason: '',
  });

  // Reschedule form
  const [rescheduleId, setRescheduleId] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({
    appointment_date: '', appointment_time: '',
  });

  const load = async () => {
    try {
      const params = filter ? { status: filter } : {};
      const { data } = await appointmentAPI.getAll(params);
      setAppointments(data.results || data);
    } catch { toast.error('Failed to load appointments.'); }
    setLoading(false);
  };

  useEffect(() => {
    load();
    if (user.role === 'patient') {
      doctorAPI.getAll().then(({ data }) => setDoctors(data.results || data)).catch(() => { });
    }
  }, [filter]);

  const handleBook = async (e) => {
    e.preventDefault();
    try {
      await appointmentAPI.create(form);
      toast.success('Appointment booked!');
      setShowForm(false);
      setForm({ doctor: '', appointment_date: '', appointment_time: '', appointment_type: 'in_person', reason: '' });
      load();
    } catch (err) {
      const msg = err.response?.data;
      toast.error(JSON.stringify(msg) || 'Booking failed.');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await appointmentAPI.cancel(id);
      toast.success('Appointment cancelled.');
      load();
    } catch { toast.error('Failed to cancel.'); }
  };

  const handleStatus = async (id, status) => {
    try {
      await appointmentAPI.updateStatus(id, { status });
      toast.success(`Status updated to ${status}.`);
      load();
    } catch { toast.error('Failed to update status.'); }
  };

  const handleRescheduleOpen = (appt) => {
    setRescheduleId(appt.id);
    setRescheduleForm({
      appointment_date: appt.appointment_date,
      appointment_time: appt.appointment_time,
    });
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    try {
      await appointmentAPI.update(rescheduleId, rescheduleForm);
      toast.success('Appointment rescheduled successfully!');
      setRescheduleId(null);
      load();
    } catch { toast.error('Failed to reschedule.'); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Appointments</h2>
        <div className="header-actions">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="filter-select">
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          {user.role === 'patient' && (
            <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setRescheduleId(null); }}>
              {showForm ? '✕ Cancel' : '+ Book Appointment'}
            </button>
          )}
        </div>
      </div>

      {/* Book Appointment Form */}
      {showForm && (
        <div className="card form-card">
          <h3>Book New Appointment</h3>
          <form onSubmit={handleBook} className="auth-form">
            <div className="form-group">
              <label>Doctor</label>
              <select name="doctor" value={form.doctor} onChange={(e) => setForm({ ...form, doctor: e.target.value })} required>
                <option value="">Select a doctor</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.user}>{d.user_name} — {d.specialization}</option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Date</label>
                <input type="date" value={form.appointment_date} onChange={(e) => setForm({ ...form, appointment_date: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Time</label>
                <input type="time" value={form.appointment_time} onChange={(e) => setForm({ ...form, appointment_time: e.target.value })} required />
              </div>
            </div>
            <div className="form-group">
              <label>Type</label>
              <select value={form.appointment_type} onChange={(e) => setForm({ ...form, appointment_type: e.target.value })}>
                <option value="in_person">In Person</option>
                <option value="telemedicine">Telemedicine</option>
              </select>
            </div>
            <div className="form-group">
              <label>Reason</label>
              <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} rows={3} />
            </div>
            <button type="submit" className="btn btn-primary">Book Appointment</button>
          </form>
        </div>
      )}

      {/* Reschedule Form */}
      {rescheduleId && (
        <div className="card form-card">
          <h3>📅 Reschedule Appointment</h3>
          <form onSubmit={handleRescheduleSubmit} className="auth-form">
            <div className="form-row">
              <div className="form-group">
                <label>New Date</label>
                <input
                  type="date"
                  value={rescheduleForm.appointment_date}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, appointment_date: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>New Time</label>
                <input
                  type="time"
                  value={rescheduleForm.appointment_time}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, appointment_time: e.target.value })}
                  required
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" className="btn btn-primary">✅ Confirm Reschedule</button>
              <button type="button" className="btn btn-secondary" onClick={() => setRescheduleId(null)}>✕ Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Appointments List */}
      {loading ? (
        <p>Loading...</p>
      ) : appointments.length === 0 ? (
        <p className="empty-state">No appointments found.</p>
      ) : (
        <div className="card-list">
          {appointments.map((a) => (
            <div key={a.id} className="appt-card">
              <div className="appt-info">
                <strong>
                  {user.role === 'patient' ? `Dr. ${a.doctor_name}` : a.patient_name}
                  {user.role === 'admin' && ` → Dr. ${a.doctor_name}`}
                </strong>
                <span>{format(new Date(a.appointment_date), 'MMMM dd, yyyy')} at {a.appointment_time}</span>
                <span className="type-tag">{a.appointment_type}</span>
                {a.reason && <p className="reason">{a.reason}</p>}
                {a.doctor_notes && <p className="notes">🩺 Doctor notes: {a.doctor_notes}</p>}
              </div>
              <div className="appt-actions">
                <span className={`status-badge status--${a.status}`}>{a.status}</span>

                {/* Patient actions */}
                {user.role === 'patient' && a.status === 'pending' && (
                  <>
                    <button className="btn btn-secondary btn-sm" onClick={() => { handleRescheduleOpen(a); setShowForm(false); }}>
                      📅 Reschedule
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleCancel(a.id)}>
                      Cancel
                    </button>
                  </>
                )}

                {/* Doctor actions */}
                {user.role === 'doctor' && a.status === 'pending' && (
                  <>
                    <button className="btn btn-success btn-sm" onClick={() => handleStatus(a.id, 'confirmed')}>Confirm</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleStatus(a.id, 'cancelled')}>Cancel</button>
                  </>
                )}
                {user.role === 'doctor' && a.status === 'confirmed' && (
                  <button className="btn btn-primary btn-sm" onClick={() => handleStatus(a.id, 'completed')}>
                    ✅ Complete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Appointments;