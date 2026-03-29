import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import { PrivateRoute, RoleRoute } from './components/common/PrivateRoute';
import Navbar from './components/common/Navbar';

import WelcomePage from './pages/Welcomepage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Appointments from './pages/Appointments';
import MedicalHistory from './pages/MedicalHistory';
import Prescriptions from './pages/Prescriptions';
import Vitals from './pages/Vitals';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import Patients from './pages/Patients';
import PatientDetail from './pages/PatientDetail';
import AdminUsers from './pages/AdminUsers';
import AdminAnalytics from './pages/AdminAnalytics';

import './App.css';

const Layout = ({ children }) => (
  <>
    <Navbar />
    <main className="main-content">{children}</main>
  </>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <ToastContainer position="top-right" autoClose={3000} />

        <Routes>
          {/* Public */}
          <Route path="/" element={<WelcomePage />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected */}
          <Route element={<PrivateRoute />}>

            <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
            <Route path="/appointments" element={<Layout><Appointments /></Layout>} />
            <Route path="/prescriptions" element={<Layout><Prescriptions /></Layout>} />
            <Route path="/profile" element={<Layout><Profile /></Layout>} />
            <Route path="/notifications" element={<Layout><Notifications /></Layout>} />

            {/* Patient */}
            <Route element={<RoleRoute roles={['patient']} />}>
              <Route path="/medical-history" element={<Layout><MedicalHistory /></Layout>} />
              <Route path="/vitals" element={<Layout><Vitals /></Layout>} />
            </Route>

            {/* Doctor + Admin */}
            <Route element={<RoleRoute roles={['doctor', 'admin']} />}>
              <Route path="/patients" element={<Layout><Patients /></Layout>} />
              <Route path="/patients/:id" element={<Layout><PatientDetail /></Layout>} />
            </Route>

            {/* Admin */}
            <Route element={<RoleRoute roles={['admin']} />}>
              <Route path="/admin/users" element={<Layout><AdminUsers /></Layout>} />
              <Route path="/admin/analytics" element={<Layout><AdminAnalytics /></Layout>} />
            </Route>

          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;