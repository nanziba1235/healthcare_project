import React, { useState, useEffect } from 'react';
import { patientAPI } from '../services/api';
import { Link } from 'react-router-dom';

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const params = search ? { search } : {};
        const { data } = await patientAPI.getAll(params);
        setPatients(data.results || data);
      } catch {}
      setLoading(false);
    };
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [search]);

  return (
    <div className="page">
      <div className="page-header">
        <h2>Patients</h2>
        <input
          className="search-input"
          placeholder="Search patients..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      {loading ? <p>Loading...</p> : patients.length === 0 ? (
        <p className="empty-state">No patients found.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Blood Group</th>
              <th>Insurance</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr key={p.id}>
                <td>{p.user_name}</td>
                <td>{p.user_email}</td>
                <td>{p.blood_group || '—'}</td>
                <td>{p.insurance_provider || '—'}</td>
                <td>
                  <Link to={`/patients/${p.id}`} className="btn btn-sm btn-secondary">View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Patients;
