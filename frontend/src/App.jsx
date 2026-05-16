import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import LandingPage from './pages/LandingPage';
import Auth from './pages/Auth';
import RecruiterDashboard from './pages/RecruiterDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CandidateDashboard from './pages/CandidateDashboard';
import InterviewRegistration from './pages/InterviewRegistration';
import InterviewSession from './pages/InterviewSession';
import { isAuthenticated, getUserRole } from './api/auth';

import { ThemeProvider } from './context/ThemeContext';
import Chatbot from './components/Chatbot';


const ProtectedRoute = ({ children, role }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/auth" replace />;
  }
  
  const userRole = getUserRole();
  
  
  if (role && userRole !== role) {
    if (userRole === 'admin') return <Navigate to="/admin" replace />;
    if (userRole === 'candidate') return <Navigate to="/candidate/dashboard" replace />;
    if (userRole === 'recruiter') return <Navigate to="/recruiter" replace />;
    
    
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_role');
    return <Navigate to="/auth" replace />;
  }
  
  return children;
};


const DashboardLayout = ({ children }) => {
  const role = getUserRole(); 
  return (
    <div className="flex">
      <Sidebar role={role} />
      <div className="flex-1 ml-20 lg:ml-64 min-h-screen transition-all">
        {children}
      </div>
    </div>
  );
};


const AppContent = () => {
  const location = useLocation();
  const isDashboard = location.pathname.startsWith('/recruiter') || 
                      location.pathname.startsWith('/candidate') || 
                      location.pathname.startsWith('/admin') ||
                      location.pathname.startsWith('/interview');

  
  if (isAuthenticated()) {
    const role = getUserRole();
    if (location.pathname === '/' || location.pathname === '/auth') {
      if (role === 'admin') return <Navigate to="/admin" replace />;
      if (role === 'candidate') return <Navigate to="/candidate/dashboard" replace />;
      if (role === 'recruiter') return <Navigate to="/recruiter" replace />;
    }
  }

  return (
    <div className="bg-bg-main min-h-screen text-text-main selection:bg-brand-primary selection:text-white transition-theme">
      
      {!isDashboard && <Navbar />}
      
      <Routes>
        
        <Route path="/" element={<LandingPage />} />

        
        <Route path="/auth" element={<Auth />} />

        
        <Route path="/interview/:token" element={<InterviewRegistration />} />
        <Route path="/interview/:token/session" element={<InterviewSession />} />

        
        <Route
          path="/recruiter/*"
          element={
            <ProtectedRoute role="recruiter">
              <DashboardLayout>
                <RecruiterDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/candidate/*"
          element={
            <ProtectedRoute role="candidate">
              <DashboardLayout>
                <CandidateDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute role="admin">
              <DashboardLayout>
                <AdminDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Chatbot />
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <Router>
        <AppContent />
      </Router>
    </ThemeProvider>
  );
}

export default App;
