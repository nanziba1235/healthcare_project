import React, { useState, useEffect } from 'react';
import { patientAPI } from '../services/api';
import { toast } from 'react-toastify';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

const Vitals = () => {
  const [vitals, setVitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    blood_pressure_systolic: '', blood_pressure_diastolic: '',
    heart_rate: '', glucose_level: '', temperature: '',
    weight: '', height: '', notes: '',
  });

  const load = async () => {
    try {
      const { data } = await patientAPI.getVitals();
      setVitals(data.results || data);
    } catch { toast.error('Failed to load vitals.'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(Object.entries(form).filter(([, v]) => v !== ''));
    try {
      await patientAPI.addVital(payload);
      toast.success('Vital record saved.');
      setShowForm(false);
      setForm({ blood_pressure_systolic: '', blood_pressure_diastolic: '', heart_rate: '', glucose_level: '', temperature: '', weight: '', height: '', notes: '' });
      load();
    } catch { toast.error('Failed to save vitals.'); }
  };

  const chartData = [...vitals].reverse().map((v) => ({
    date: format(new Date(v.recorded_at), 'MMM dd'),
    systolic: v.blood_pressure_systolic,
    diastolic: v.blood_pressure_diastolic,
    heart_rate: v.heart_rate,
    glucose: v.glucose_level,
  }));

  return (
    <div className="page">
      <div className="page-header">
        <h2>Health Vitals</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Log Vitals'}
        </button>
      </div>

      {showForm && (
        <div className="card form-card">
          <h3>Log Vital Signs</h3>
          <form onSubmit={handleAdd} className="auth-form">
            <div className="form-row">
              <div className="form-group">
                <label>BP Systolic (mmHg)</label>
                <input type="number" value={form.blood_pressure_systolic} onChange={(e) => setForm({ ...form, blood_pressure_systolic: e.target.value })} />
              </div>
              <div className="form-group">
                <label>BP Diastolic (mmHg)</label>
                <input type="number" value={form.blood_pressure_diastolic} onChange={(e) => setForm({ ...form, blood_pressure_diastolic: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Heart Rate (bpm)</label>
                <input type="number" value={form.heart_rate} onChange={(e) => setForm({ ...form, heart_rate: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Glucose (mg/dL)</label>
                <input type="number" step="0.1" value={form.glucose_level} onChange={(e) => setForm({ ...form, glucose_level: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Temperature (°C)</label>
                <input type="number" step="0.1" value={form.temperature} onChange={(e) => setForm({ ...form, temperature: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Weight (kg)</label>
                <input type="number" step="0.1" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Notes</label>
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} />
            </div>
            <button type="submit" className="btn btn-primary">Save</button>
          </form>
        </div>
      )}

      {chartData.length > 1 && (
        <div className="card chart-card">
          <h3>Blood Pressure & Heart Rate Trend</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="systolic" stroke="#e74c3c" name="Systolic" />
              <Line type="monotone" dataKey="diastolic" stroke="#3498db" name="Diastolic" />
              <Line type="monotone" dataKey="heart_rate" stroke="#2ecc71" name="Heart Rate" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {loading ? <p>Loading...</p> : vitals.length === 0 ? (
        <p className="empty-state">No vitals recorded yet.</p>
      ) : (
        <div className="card-list">
          {vitals.map((v) => (
            <div key={v.id} className="vital-card card">
              <div className="vital-date">{format(new Date(v.recorded_at), 'MMMM dd, yyyy — HH:mm')}</div>
              <div className="vital-grid">
                {v.blood_pressure_systolic && <div className="vital-item"><span>❤️ BP</span><strong>{v.blood_pressure_systolic}/{v.blood_pressure_diastolic} mmHg</strong></div>}
                {v.heart_rate && <div className="vital-item"><span>💓 Heart Rate</span><strong>{v.heart_rate} bpm</strong></div>}
                {v.glucose_level && <div className="vital-item"><span>🩸 Glucose</span><strong>{v.glucose_level} mg/dL</strong></div>}
                {v.temperature && <div className="vital-item"><span>🌡 Temp</span><strong>{v.temperature}°C</strong></div>}
                {v.weight && <div className="vital-item"><span>⚖️ Weight</span><strong>{v.weight} kg</strong></div>}
              </div>
              {v.notes && <p className="notes">{v.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Vitals;
