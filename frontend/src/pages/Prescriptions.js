import React, { useState, useEffect } from 'react';
import { prescriptionAPI, patientAPI, appointmentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { toast } from 'react-toastify';

const Prescriptions = () => {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    patient: '', diagnosis: '', notes: '', follow_up_date: '',
    medications: [{ name: '', dosage: '', frequency: 'once_daily', duration_days: 7, instructions: '' }],
  });

  const load = async () => {
    try {
      const { data } = await prescriptionAPI.getAll();
      setPrescriptions(data.results || data);
    } catch { toast.error('Failed to load prescriptions.'); }
    setLoading(false);
  };

  useEffect(() => {
    load();
    if (user.role === 'doctor') {
      patientAPI.getAll().then(({ data }) => setPatients(data.results || data)).catch(() => {});
    }
  }, []);

  const addMed = () => setForm({
    ...form,
    medications: [...form.medications, { name: '', dosage: '', frequency: 'once_daily', duration_days: 7, instructions: '' }],
  });

  const updateMed = (idx, field, value) => {
    const meds = [...form.medications];
    meds[idx][field] = value;
    setForm({ ...form, medications: meds });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await prescriptionAPI.create(form);
      toast.success('Prescription created.');
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(JSON.stringify(err.response?.data) || 'Failed to create prescription.');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Prescriptions</h2>
        {user.role === 'doctor' && (
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✕ Cancel' : '+ New Prescription'}
          </button>
        )}
      </div>

      {showForm && (
        <div className="card form-card">
          <h3>Create Prescription</h3>
          <form onSubmit={handleCreate} className="auth-form">
            <div className="form-group">
              <label>Patient</label>
              <select value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })} required>
                <option value="">Select patient</option>
                {patients.map((p) => <option key={p.id} value={p.user}>{p.user_name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Diagnosis</label>
              <textarea value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} rows={3} required />
            </div>
            <div className="form-group">
              <label>Notes</label>
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} />
            </div>
            <div className="form-group">
              <label>Follow-up Date</label>
              <input type="date" value={form.follow_up_date} onChange={(e) => setForm({ ...form, follow_up_date: e.target.value })} />
            </div>
            <h4>Medications</h4>
            {form.medications.map((med, idx) => (
              <div key={idx} className="medication-row card">
                <div className="form-row">
                  <div className="form-group">
                    <label>Name</label>
                    <input value={med.name} onChange={(e) => updateMed(idx, 'name', e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>Dosage</label>
                    <input value={med.dosage} onChange={(e) => updateMed(idx, 'dosage', e.target.value)} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Frequency</label>
                    <select value={med.frequency} onChange={(e) => updateMed(idx, 'frequency', e.target.value)}>
                      <option value="once_daily">Once Daily</option>
                      <option value="twice_daily">Twice Daily</option>
                      <option value="three_daily">Three Times Daily</option>
                      <option value="as_needed">As Needed</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Duration (days)</label>
                    <input type="number" value={med.duration_days} onChange={(e) => updateMed(idx, 'duration_days', e.target.value)} min={1} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Instructions</label>
                  <input value={med.instructions} onChange={(e) => updateMed(idx, 'instructions', e.target.value)} />
                </div>
              </div>
            ))}
            <button type="button" className="btn btn-secondary" onClick={addMed}>+ Add Medication</button>
            <button type="submit" className="btn btn-primary" style={{ marginLeft: '0.5rem' }}>Create Prescription</button>
          </form>
        </div>
      )}

      {loading ? <p>Loading...</p> : prescriptions.length === 0 ? (
        <p className="empty-state">No prescriptions found.</p>
      ) : (
        <div className="card-list">
          {prescriptions.map((rx) => (
            <div key={rx.id} className="rx-card card">
              <div className="rx-header">
                <div>
                  <strong>{user.role === 'patient' ? `Dr. ${rx.doctor_name}` : rx.patient_name}</strong>
                  <span className="date-tag">{format(new Date(rx.created_at), 'MMM dd, yyyy')}</span>
                </div>
                {rx.follow_up_date && <span className="followup">Follow-up: {rx.follow_up_date}</span>}
              </div>
              <p className="diagnosis"><strong>Diagnosis:</strong> {rx.diagnosis}</p>
              <div className="medications">
                <strong>Medications:</strong>
                {rx.medications?.map((m) => (
                  <div key={m.id} className="med-item">
                    💊 <strong>{m.name}</strong> — {m.dosage}, {m.frequency.replace('_', ' ')}, {m.duration_days} days
                    {m.instructions && <span className="med-instructions"> ({m.instructions})</span>}
                  </div>
                ))}
              </div>
              {rx.notes && <p className="notes"><strong>Notes:</strong> {rx.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Prescriptions;
