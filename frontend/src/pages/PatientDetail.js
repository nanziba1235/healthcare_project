import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { patientAPI } from '../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const PatientDetail = () => {
    const { id } = useParams();
    const [patient, setPatient] = useState(null);
    const [history, setHistory] = useState([]);
    const [labs, setLabs] = useState([]);
    const [vitals, setVitals] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [p, h, l, v] = await Promise.all([
                    patientAPI.getById(id),
                    patientAPI.getMedicalHistoryById(id),
                    patientAPI.getLabResultsById(id),
                    patientAPI.getVitalsById(id),
                ]);
                setPatient(p.data);
                setHistory(h.data.results || h.data);
                setLabs(l.data.results || l.data);
                setVitals(v.data.results || v.data);
            } catch { toast.error('Failed to load patient data.'); }
            setLoading(false);
        };
        load();
    }, [id]);

    if (loading) return <p>Loading...</p>;
    if (!patient) return <p>Patient not found.</p>;

    return (
        <div className="page">
            <div className="page-header">
                <h2>Patient: {patient.user_name}</h2>
                <Link to="/patients" className="btn btn-secondary">← Back</Link>
            </div>

            {/* Basic Info */}
            <div className="card">
                <h3>Basic Information</h3>
                <div className="vital-grid" style={{ marginTop: '1rem' }}>
                    <div className="vital-item"><span>Email</span><strong>{patient.user_email}</strong></div>
                    <div className="vital-item"><span>Blood Group</span><strong>{patient.blood_group || '—'}</strong></div>
                    <div className="vital-item"><span>Insurance</span><strong>{patient.insurance_provider || '—'}</strong></div>
                    <div className="vital-item"><span>Emergency Contact</span><strong>{patient.emergency_contact_name || '—'}</strong></div>
                    <div className="vital-item"><span>Emergency Phone</span><strong>{patient.emergency_contact_phone || '—'}</strong></div>
                </div>
            </div>

            {/* Medical History */}
            <div className="card">
                <h3>Medical History</h3>
                {history.length === 0 ? <p className="empty-state">No records.</p> : (
                    <table className="data-table">
                        <thead>
                            <tr><th>Category</th><th>Title</th><th>Description</th><th>Date</th></tr>
                        </thead>
                        <tbody>
                            {history.map((h) => (
                                <tr key={h.id}>
                                    <td><span className={`status-badge status--pending`}>{h.category}</span></td>
                                    <td>{h.title}</td>
                                    <td>{h.description || '—'}</td>
                                    <td>{h.date_recorded || '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Lab Results */}
            <div className="card">
                <h3>Lab Results</h3>
                {labs.length === 0 ? <p className="empty-state">No lab results.</p> : (
                    <table className="data-table">
                        <thead>
                            <tr><th>Test Name</th><th>Date</th><th>Notes</th><th>File</th></tr>
                        </thead>
                        <tbody>
                            {labs.map((l) => (
                                <tr key={l.id}>
                                    <td>{l.test_name}</td>
                                    <td>{l.test_date}</td>
                                    <td>{l.notes || '—'}</td>
                                    <td><a href={l.result_file} target="_blank" rel="noreferrer" className="btn btn-sm btn-secondary">View</a></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Vitals */}
            <div className="card">
                <h3>Recent Vitals</h3>
                {vitals.length === 0 ? <p className="empty-state">No vitals recorded.</p> : (
                    <table className="data-table">
                        <thead>
                            <tr><th>Date</th><th>BP</th><th>Heart Rate</th><th>Glucose</th><th>Temp</th><th>Weight</th></tr>
                        </thead>
                        <tbody>
                            {vitals.slice(0, 10).map((v) => (
                                <tr key={v.id}>
                                    <td>{format(new Date(v.recorded_at), 'MMM dd, yyyy')}</td>
                                    <td>{v.blood_pressure_systolic ? `${v.blood_pressure_systolic}/${v.blood_pressure_diastolic}` : '—'}</td>
                                    <td>{v.heart_rate || '—'}</td>
                                    <td>{v.glucose_level || '—'}</td>
                                    <td>{v.temperature || '—'}</td>
                                    <td>{v.weight || '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default PatientDetail;