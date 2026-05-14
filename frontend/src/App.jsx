import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Pages
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import PatientOverview from './pages/PatientOverview';
import RecordingPage from './pages/RecordingPage';
import HistoryPage from './pages/HistoryPage';
import PatientAccess from './pages/PatientAccess';
import DoctorProfile from './pages/DoctorProfile';
import DoctorAppointments from './pages/DoctorAppointments';

// Protected Route Wrapper
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("medscribe_token");
  if (!token) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<AuthPage />} />
        <Route path="/patient-portal" element={<PatientAccess />} />

        {/* Doctor Protected Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />

        <Route path="/profile" element={
          <ProtectedRoute>
            <DoctorProfile />
          </ProtectedRoute>
        } />
        
        <Route path="/appointments" element={
          <ProtectedRoute>
            <DoctorAppointments />
          </ProtectedRoute>
        } />
        
        <Route path="/patient/:id" element={
          <ProtectedRoute>
            <PatientOverview />
          </ProtectedRoute>
        } />
        
        <Route path="/record/:id" element={
          <ProtectedRoute>
            <RecordingPage />
          </ProtectedRoute>
        } />
        
        <Route path="/history/:id" element={
          <ProtectedRoute>
            <HistoryPage />
          </ProtectedRoute>
        } />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}