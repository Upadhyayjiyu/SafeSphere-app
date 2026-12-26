import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import AboutPage from './pages/public/AboutPage';
import HowItWorksPage from './pages/public/HowItWorksPage';
import PrivacyPolicyPage from './pages/public/PrivacyPolicyPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

// User Pages
import DashboardPage from './pages/user/DashboardPage';
import RiskAnalysisPage from './pages/user/RiskAnalysisPage';
import SafetyMapPage from './pages/user/SafetyMapPage';
import RoutePlannerPage from './pages/user/RoutePlannerPage';
import IncidentReportingPage from './pages/user/IncidentReportingPage';
import AlertsPage from './pages/user/AlertsPage';
import EmergencyPage from './pages/user/EmergencyPage';
import RiskHistoryPage from './pages/user/RiskHistoryPage';
import ProfilePage from './pages/user/ProfilePage';
import PrivacySettingsPage from './pages/user/PrivacySettingsPage';

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import IncidentModerationPage from './pages/admin/IncidentModerationPage';
import UserManagementPage from './pages/admin/UserManagementPage';
import HotspotAnalyticsPage from './pages/admin/HotspotAnalyticsPage';
import AuditLogsPage from './pages/admin/AuditLogsPage';

// Admin Protected Route Wrapper
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user || user.role !== 'ADMIN') {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* User Routes */}
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/risk-analysis" element={<RiskAnalysisPage />} />
              <Route path="/map" element={<SafetyMapPage />} />
              <Route path="/routes" element={<RoutePlannerPage />} />
              <Route path="/incidents" element={<IncidentReportingPage />} />
              <Route path="/alerts" element={<AlertsPage />} />
              <Route path="/emergency" element={<EmergencyPage />} />
              <Route path="/history" element={<RiskHistoryPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/privacy-settings" element={<PrivacySettingsPage />} />

              {/* Admin Routes */}
              <Route path="/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
              <Route path="/admin/incidents" element={<AdminRoute><IncidentModerationPage /></AdminRoute>} />
              <Route path="/admin/users" element={<AdminRoute><UserManagementPage /></AdminRoute>} />
              <Route path="/admin/hotspots" element={<AdminRoute><HotspotAnalyticsPage /></AdminRoute>} />
              <Route path="/admin/audit-logs" element={<AdminRoute><AuditLogsPage /></AdminRoute>} />

              {/* Fallback Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}
