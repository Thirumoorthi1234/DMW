import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import LanguageTranslator from './components/common/LanguageTranslator';

// Protected Gateways
import ProtectedRoute, { RoleRoute } from './components/common/ProtectedRoute';

// Layout Frames
import Navbar from './components/common/Navbar';
import Sidebar from './components/common/Sidebar';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import InactiveUsers from './pages/admin/InactiveUsers';
import DepartmentManagement from './pages/admin/DepartmentManagement';
import ProgramsOverview from './pages/admin/ProgramsOverview';
import ReportsPage from './pages/admin/ReportsPage';
import ActivityLogsPage from './pages/admin/ActivityLogsPage';
import SkillMatrixManagement from './pages/admin/SkillMatrixManagement';
import SkillGapAnalysis from './pages/admin/SkillGapAnalysis';
import ReskillTrainingManager from './pages/admin/ReskillTrainingManager';
import WebcamApprovals from './pages/admin/WebcamApprovals';

// Manager Pages
import ManagerDashboard from './pages/manager/ManagerDashboard';
import ProgramApprovals from './pages/manager/ProgramApprovals';
import TeamProgress from './pages/manager/TeamProgress';
import DepartmentReports from './pages/manager/DepartmentReports';
import SkillMatrixFeedback from './pages/manager/SkillMatrixFeedback';

// Trainer Pages
import TrainerDashboard from './pages/trainer/TrainerDashboard';
import TrainerPrograms from './pages/trainer/TrainerPrograms';
import ProgramBuilder from './pages/trainer/ProgramBuilder';
import TraineesTracker from './pages/trainer/TraineesTracker';
import LogsReview from './pages/trainer/LogsReview';
import AssessmentBuilder from './pages/trainer/AssessmentBuilder';
import AssessmentResults from './pages/trainer/AssessmentResults';
import CertificateIssuance from './pages/trainer/CertificateIssuance';
import SkillMatrixConsolidation from './pages/trainer/SkillMatrixConsolidation';
import SkillMatrixReview from './pages/trainer/SkillMatrixReview';

// Trainee Pages
import UserDashboard from './pages/user/UserDashboard';
import MyTraining from './pages/user/MyTraining';
import LogSubmission from './pages/user/LogSubmission';
import LogHistory from './pages/user/LogHistory';
import TakeAssessment from './pages/user/TakeAssessment';
import MyResults from './pages/user/MyResults';
import MyDocuments from './pages/user/MyDocuments';
import MyCertificates from './pages/user/MyCertificates';
import SkillSelfAssessment from './pages/user/SkillSelfAssessment';
import MySkillMatrix from './pages/user/MySkillMatrix';

// Shared Pages
import NotificationsPage from './pages/shared/NotificationsPage';
import ProfilePage from './pages/shared/ProfilePage';
import NotFoundPage from './pages/shared/NotFoundPage';

const NavigateToDashboard = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  
  switch (user.role) {
    case 'admin': return <Navigate to="/admin/dashboard" replace />;
    case 'manager': return <Navigate to="/manager/dashboard" replace />;
    case 'trainer': return <Navigate to="/trainer/dashboard" replace />;
    case 'user':
    default:
      return <Navigate to="/user/dashboard" replace />;
  }
};

// Master Layout Wrapper
const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 font-sans">
      <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex flex-1">
        <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(false)} />
        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          <Routes>
            {/* Shared Protected Paths */}
            <Route path="/" element={<NavigateToDashboard />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="notifications" element={<NotificationsPage />} />

            {/* Admin Paths */}
            <Route element={<RoleRoute allowedRoles={['admin']} />}>
              <Route path="admin/dashboard" element={<AdminDashboard />} />
              <Route path="admin/users" element={<UserManagement />} />
              <Route path="admin/inactive-users" element={<InactiveUsers />} />
              <Route path="admin/departments" element={<DepartmentManagement />} />
              <Route path="admin/programs" element={<ProgramsOverview />} />
              <Route path="admin/reports" element={<ReportsPage />} />
              <Route path="admin/activity-logs" element={<ActivityLogsPage />} />
              <Route path="admin/skill-matrix" element={<SkillMatrixManagement />} />
              <Route path="admin/gap-analysis" element={<SkillGapAnalysis />} />
              <Route path="admin/reskill-training" element={<ReskillTrainingManager />} />
              <Route path="admin/webcam-approvals" element={<WebcamApprovals />} />
            </Route>

            {/* Manager Paths */}
            <Route element={<RoleRoute allowedRoles={['manager']} />}>
              <Route path="manager/dashboard" element={<ManagerDashboard />} />
              <Route path="manager/approvals" element={<ProgramApprovals />} />
              <Route path="manager/team" element={<TeamProgress />} />
              <Route path="manager/reports" element={<DepartmentReports />} />
              <Route path="manager/skill-matrix" element={<SkillMatrixFeedback />} />
            </Route>

            {/* Trainer Paths */}
            <Route element={<RoleRoute allowedRoles={['trainer']} />}>
              <Route path="trainer/dashboard" element={<TrainerDashboard />} />
              <Route path="trainer/programs" element={<TrainerPrograms />} />
              <Route path="trainer/programs/new" element={<ProgramBuilder />} />
              <Route path="trainer/programs/:id/edit" element={<ProgramBuilder />} />
              <Route path="trainer/trainees" element={<TraineesTracker />} />
              <Route path="trainer/logs" element={<LogsReview />} />
              <Route path="trainer/assessments" element={<AssessmentBuilder />} />
              <Route path="trainer/results" element={<AssessmentResults />} />
              <Route path="trainer/certificates" element={<CertificateIssuance />} />
              <Route path="trainer/skill-matrix/consolidate" element={<SkillMatrixConsolidation />} />
              <Route path="trainer/skill-matrix/review" element={<SkillMatrixReview />} />
            </Route>

            {/* Trainee / User Paths */}
            <Route element={<RoleRoute allowedRoles={['user']} />}>
              <Route path="user/dashboard" element={<UserDashboard />} />
              <Route path="user/my-training" element={<MyTraining />} />
              <Route path="user/logs/new" element={<LogSubmission />} />
              <Route path="user/logs" element={<LogHistory />} />
              <Route path="user/assessments/:id/take" element={<TakeAssessment />} />
              <Route path="user/results" element={<MyResults />} />
              <Route path="user/documents" element={<MyDocuments />} />
              <Route path="user/certificates" element={<MyCertificates />} />
              <Route path="user/skill-matrix/new" element={<SkillSelfAssessment />} />
              <Route path="user/skill-matrix" element={<MySkillMatrix />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export const App = () => {
  return (
    <Router basename={process.env.PUBLIC_URL}>
      <AuthProvider>
        <NotificationProvider>
          <Toaster 
            position="top-right"
            toastOptions={{
              className: 'font-sans text-xs font-bold rounded-xl border border-neutral-100 shadow-xl',
              duration: 4000,
            }}
          />
          <LanguageTranslator />
          <Routes>
            {/* Open Paths */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

            {/* Auth Gateways */}
            <Route path="/*" element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            } />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;
