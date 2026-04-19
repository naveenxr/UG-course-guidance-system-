import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import Recommendations from './pages/Recommendations';
import EligibleColleges from './pages/EligibleColleges';
import CompareColleges from './pages/CompareColleges';
import FeesPage from './pages/FeesPage';
import ApplyAdmission from './pages/ApplyAdmission';
import ApplicationTracking from './pages/ApplicationTracking';
import CollegeDetails from './pages/CollegeDetails';
import ManageColleges from './pages/ManageColleges';
import ManageCourses from './pages/ManageCourses';
import ManageCutoff from './pages/ManageCutoff';
import ManageFees from './pages/ManageFees';
import ManageSeats from './pages/ManageSeats';
import ViewApplications from './pages/ViewApplications';
import ManageStudents from './pages/ManageStudents';
import ReportsDashboard from './pages/ReportsDashboard';

import UploadDocuments from './pages/UploadDocuments';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-slate-50 font-sans">
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Student Routes */}
            <Route element={<ProtectedRoute allowedRoles={['student']} />}>
              <Route path="/student" element={<StudentDashboard />} />
              <Route path="/student/verification" element={<UploadDocuments />} />
              <Route path="/student/eligible" element={<EligibleColleges />} />
              <Route path="/student/recommendations" element={<Recommendations />} />
              <Route path="/student/compare" element={<CompareColleges />} />
              <Route path="/student/fees" element={<FeesPage />} />
              <Route path="/student/apply" element={<ApplyAdmission />} />
              <Route path="/student/applications" element={<ApplicationTracking />} />
              <Route path="/student/college/:id" element={<CollegeDetails />} />
            </Route>

            {/* Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['system_admin', 'admission_team']} />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/colleges" element={<ManageColleges />} />
              <Route path="/admin/students" element={<ManageStudents />} />
              <Route path="/admin/courses" element={<ManageCourses />} />
              <Route path="/admin/cutoff" element={<ManageCutoff />} />
              <Route path="/admin/fees" element={<ManageFees />} />
              <Route path="/admin/applications" element={<ViewApplications />} />
              <Route path="/admin/seats" element={<ManageSeats />} />
              <Route path="/admin/reports" element={<ReportsDashboard />} />
              <Route path="/admin/college/:id" element={<CollegeDetails />} />
            </Route>
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
