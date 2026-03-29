import React, { useState, useEffect } from 'react';
import { patientAPI } from '../services/api';
import { toast } from 'react-toastify';

const CATEGORIES = ['allergy', 'medication', 'surgery', 'condition', 'vaccination', 'other'];

const MedicalHistory = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [activeFilter, setActiveFilter] = useState('');
  const [form, setForm] = useState({ category: 'allergy', title: '', description: '', date_recorded: '' });

  const load = async () => {
    try {
      const { data } = await patientAPI.getMedicalHistory();
      setRecords(data.results || data);
    } catch { toast.error('Failed to load medical history.'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await patientAPI.addMedicalHistory(form);
      toast.success('Record added.');
      setShowForm(false);
      setForm({ category: 'allergy', title: '', description: '', date_recorded: '' });
      load();
    } catch { toast.error('Failed to add record.'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await patientAPI.deleteMedicalHistory(id);
      toast.success('Record deleted.');
      load();
    } catch { toast.error('Failed to delete.'); }
  };

  const filtered = activeFilter ? records.filter((r) => r.category === activeFilter) : records;

  const categoryIcon = { allergy: '⚠️', medication: '💊', surgery: '🔪', condition: '🩺', vaccination: '💉', other: '📋' };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Medical History</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Add Record'}
        </button>
      </div>

      <div className="filter-tabs">
        <button className={!activeFilter ? 'tab active' : 'tab'} onClick={() => setActiveFilter('')}>All</button>
        {CATEGORIES.map((c) => (
          <button key={c} className={activeFilter === c ? 'tab active' : 'tab'} onClick={() => setActiveFilter(c)}>
            {categoryIcon[c]} {c.charAt(0).toUpperCase() + c.slice(1)}
          </button>
        ))}
      </div>

      {showForm && (
        <div className="card form-card">
          <h3>Add Medical Record</h3>
          <form onSubmit={handleAdd} className="auth-form">
            <div className="form-row">
              <div className="form-group">
                <label>Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Date Recorded</label>
                <input type="date" value={form.date_recorded} onChange={(e) => setForm({ ...form, date_recorded: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Title</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
            </div>
            <button type="submit" className="btn btn-primary">Save Record</button>
          </form>
        </div>
      )}

      {loading ? <p>Loading...</p> : filtered.length === 0 ? (
        <p className="empty-state">No records found.</p>
      ) : (
        <div className="card-grid">
          {filtered.map((r) => (
            <div key={r.id} className={`history-card history-card--${r.category}`}>
              <div className="history-header">
                <span className="history-icon">{categoryIcon[r.category]}</span>
                <span className="history-category">{r.category}</span>
                <button className="btn-icon btn-danger" onClick={() => handleDelete(r.id)}>🗑</button>
              </div>
              <h4>{r.title}</h4>
              {r.description && <p>{r.description}</p>}
              {r.date_recorded && <small>Recorded: {r.date_recorded}</small>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MedicalHistory;
