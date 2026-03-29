import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI, doctorAPI, patientAPI } from '../services/api';
import { toast } from 'react-toastify';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    first_name: user.first_name || '',
    last_name: user.last_name || '',
    email: user.email || '',
    phone: user.phone || '',
    address: user.address || '',
    gender: user.gender || '',
  });
  const [doctorForm, setDoctorForm] = useState({
    specialization: '',
    license_number: '',
    years_of_experience: '',
    consultation_fee: '',
    bio: '',
    is_available: true,
  });
  const [patientForm, setPatientForm] = useState({
    blood_group: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    insurance_provider: '',
    insurance_number: '',
  });
  const [pwForm, setPwForm] = useState({
    old_password: '', new_password: '', new_password2: ''
  });
  const [saving, setSaving] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    const loadRoleProfile = async () => {
      try {
        if (user.role === 'doctor') {
          const { data } = await doctorAPI.getProfile();
          setDoctorForm({
            specialization: data.specialization || '',
            license_number: data.license_number || '',
            years_of_experience: data.years_of_experience || '',
            consultation_fee: data.consultation_fee || '',
            bio: data.bio || '',
            is_available: data.is_available ?? true,
          });
        } else if (user.role === 'patient') {
          const { data } = await patientAPI.getProfile();
          setPatientForm({
            blood_group: data.blood_group || '',
            emergency_contact_name: data.emergency_contact_name || '',
            emergency_contact_phone: data.emergency_contact_phone || '',
            insurance_provider: data.insurance_provider || '',
            insurance_number: data.insurance_number || '',
          });
        }
      } catch { }
      setLoadingProfile(false);
    };
    loadRoleProfile();
  }, [user.role]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await authAPI.updateProfile(form);
      updateUser(data);
      toast.success('Personal info updated!');
    } catch { toast.error('Failed to update profile.'); }
    setSaving(false);
  };

  const handleDoctorSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await doctorAPI.updateProfile(doctorForm);
      toast.success('Doctor profile updated!');
    } catch (err) {
      toast.error(JSON.stringify(err.response?.data) || 'Failed to update.');
    }
    setSaving(false);
  };

  const handlePatientSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await patientAPI.updateProfile(patientForm);
      toast.success('Patient profile updated!');
    } catch (err) {
      toast.error(JSON.stringify(err.response?.data) || 'Failed to update.');
    }
    setSaving(false);
  };

  const handlePwChange = async (e) => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.new_password2) {
      toast.error('New passwords do not match!');
      return;
    }
    try {
      await authAPI.changePassword(pwForm);
      toast.success('Password changed successfully.');
      setPwForm({ old_password: '', new_password: '', new_password2: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password.');
    }
  };

  if (loadingProfile) return <p>Loading profile...</p>;

  return (
    <div className="page">
      <h2>My Profile</h2>

      <div className="profile-grid">
        {/* Personal Info */}
        <div className="card form-card">
          <h3>👤 Personal Information</h3>
          <div className="profile-avatar">
            {user.first_name?.[0]?.toUpperCase() || user.username?.[0]?.toUpperCase()}
          </div>
          <p className="profile-role">{user.role?.toUpperCase()}</p>
          <form onSubmit={handleSave} className="auth-form">
            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Address</label>
              <textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={3} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Personal Info'}
            </button>
          </form>
        </div>

        {/* Doctor Profile */}
        {user.role === 'doctor' && (
          <div className="card form-card">
            <h3>🩺 Doctor Details</h3>
            <form onSubmit={handleDoctorSave} className="auth-form">
              <div className="form-group">
                <label>Specialization ⭐</label>
                <input
                  value={doctorForm.specialization}
                  onChange={(e) => setDoctorForm({ ...doctorForm, specialization: e.target.value })}
                  placeholder="e.g. Cardiologist, Dentist, Surgeon"
                  required
                />
              </div>
              <div className="form-group">
                <label>License Number</label>
                <input
                  value={doctorForm.license_number}
                  onChange={(e) => setDoctorForm({ ...doctorForm, license_number: e.target.value })}
                  placeholder="e.g. BMDC-12345"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Years of Experience</label>
                  <input
                    type="number"
                    value={doctorForm.years_of_experience}
                    onChange={(e) => setDoctorForm({ ...doctorForm, years_of_experience: e.target.value })}
                    placeholder="e.g. 5"
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label>Consultation Fee (BDT)</label>
                  <input
                    type="number"
                    value={doctorForm.consultation_fee}
                    onChange={(e) => setDoctorForm({ ...doctorForm, consultation_fee: e.target.value })}
                    placeholder="e.g. 500"
                    min="0"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Bio</label>
                <textarea
                  value={doctorForm.bio}
                  onChange={(e) => setDoctorForm({ ...doctorForm, bio: e.target.value })}
                  rows={3}
                  placeholder="Write a short bio about yourself..."
                />
              </div>
              <div className="form-group">
                <label>Availability</label>
                <select
                  value={doctorForm.is_available}
                  onChange={(e) => setDoctorForm({ ...doctorForm, is_available: e.target.value === 'true' })}
                >
                  <option value="true">Available ✅</option>
                  <option value="false">Not Available ❌</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Doctor Details'}
              </button>
            </form>
          </div>
        )}

        {/* Patient Profile */}
        {user.role === 'patient' && (
          <div className="card form-card">
            <h3>🏥 Patient Details</h3>
            <form onSubmit={handlePatientSave} className="auth-form">
              <div className="form-group">
                <label>Blood Group ⭐</label>
                <select
                  value={patientForm.blood_group}
                  onChange={(e) => setPatientForm({ ...patientForm, blood_group: e.target.value })}
                >
                  <option value="">Select Blood Group</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Emergency Contact Name</label>
                  <input
                    value={patientForm.emergency_contact_name}
                    onChange={(e) => setPatientForm({ ...patientForm, emergency_contact_name: e.target.value })}
                    placeholder="e.g. Father, Mother"
                  />
                </div>
                <div className="form-group">
                  <label>Emergency Contact Phone</label>
                  <input
                    value={patientForm.emergency_contact_phone}
                    onChange={(e) => setPatientForm({ ...patientForm, emergency_contact_phone: e.target.value })}
                    placeholder="e.g. 01700000000"
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Insurance Provider</label>
                  <input
                    value={patientForm.insurance_provider}
                    onChange={(e) => setPatientForm({ ...patientForm, insurance_provider: e.target.value })}
                    placeholder="e.g. Green Delta"
                  />
                </div>
                <div className="form-group">
                  <label>Insurance Number</label>
                  <input
                    value={patientForm.insurance_number}
                    onChange={(e) => setPatientForm({ ...patientForm, insurance_number: e.target.value })}
                    placeholder="e.g. INS-12345"
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Patient Details'}
              </button>
            </form>
          </div>
        )}

        {/* Change Password */}
        <div className="card form-card">
          <h3>🔒 Change Password</h3>
          <form onSubmit={handlePwChange} className="auth-form">
            <div className="form-group">
              <label>Current Password</label>
              <input type="password" value={pwForm.old_password} onChange={(e) => setPwForm({ ...pwForm, old_password: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>New Password</label>
              <input type="password" value={pwForm.new_password} onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <input type="password" value={pwForm.new_password2} onChange={(e) => setPwForm({ ...pwForm, new_password2: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-primary">Update Password</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;