import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Building, GraduationCap, 
  FileText, Award, BarChart3, History, BookOpen, 
  ClipboardCheck, Settings, UploadCloud, BellRing
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const adminLinks = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Active Users', path: '/admin/users', icon: Users },
    { label: 'Inactive Users', path: '/admin/inactive-users', icon: Users },
    { label: 'Departments', path: '/admin/departments', icon: Building },
    { label: 'Programs', path: '/admin/programs', icon: GraduationCap },
    { label: 'System Reports', path: '/admin/reports', icon: BarChart3 },
    { label: 'Activity Logs', path: '/admin/activity-logs', icon: History },
    { label: 'Skill Matrix', path: '/admin/skill-matrix', icon: ClipboardCheck },
    { label: 'Gap Analysis', path: '/admin/gap-analysis', icon: BarChart3 },
    { label: 'Reskill Training', path: '/admin/reskill-training', icon: GraduationCap },
    { label: 'Webcam Approvals', path: '/admin/webcam-approvals', icon: ClipboardCheck },
  ];

  const managerLinks = [
    { label: 'Dashboard', path: '/manager/dashboard', icon: LayoutDashboard },
    { label: 'Approvals Queue', path: '/manager/approvals', icon: ClipboardCheck },
    { label: 'Team Tracker', path: '/manager/team', icon: Users },
    { label: 'Dept Reports', path: '/manager/reports', icon: BarChart3 },
    { label: 'Matrix Review', path: '/manager/skill-matrix', icon: ClipboardCheck },
  ];

  const trainerLinks = [
    { label: 'Dashboard', path: '/trainer/dashboard', icon: LayoutDashboard },
    { label: 'My Programs', path: '/trainer/programs', icon: GraduationCap },
    { label: 'Log Reviews', path: '/trainer/logs', icon: ClipboardCheck },
    { label: 'Quizzes Builder', path: '/trainer/assessments', icon: BookOpen },
    { label: 'Trainees Tracker', path: '/trainer/trainees', icon: Users },
    { label: 'Issue Certificates', path: '/trainer/certificates', icon: Award },
    { label: 'Matrix Consolidation', path: '/trainer/skill-matrix/consolidate', icon: ClipboardCheck },
    { label: 'Matrix Review', path: '/trainer/skill-matrix/review', icon: ClipboardCheck },
  ];

  const traineeLinks = [
    { label: 'Dashboard', path: '/user/dashboard', icon: LayoutDashboard },
    { label: 'My Training', path: '/user/my-training', icon: GraduationCap },
    { label: 'Log History', path: '/user/logs', icon: History },
    { label: 'Assessment Results', path: '/user/results', icon: ClipboardCheck },
    { label: 'Documents Vault', path: '/user/documents', icon: UploadCloud },
    { label: 'Certificates', path: '/user/certificates', icon: Award },
    { label: 'My Skill Matrix', path: '/user/skill-matrix', icon: ClipboardCheck },
  ];

  const getLinksByRole = (role) => {
    switch (role) {
      case 'admin': return adminLinks;
      case 'manager': return managerLinks;
      case 'trainer': return trainerLinks;
      case 'user':
      default:
        return traineeLinks;
    }
  };

  const navLinks = getLinksByRole(user.role);

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={toggleSidebar}
          className="fixed inset-0 z-30 bg-neutral-900/40 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-[61px] bottom-0 left-0 z-30 w-64 bg-white border-r border-neutral-200/80 p-4 transform transition-transform duration-300 ease-in-out md:translate-x-0 md:sticky flex flex-col justify-between ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex-1 overflow-y-auto">
          <nav className="space-y-1">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest px-3 block mb-4">
              Navigation Menu
            </span>
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname.startsWith(link.path);

              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => {
                    if (window.innerWidth < 768) {
                      toggleSidebar();
                    }
                  }}
                  className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                    isActive
                      ? 'bg-orange-500 text-white shadow-premium shadow-orange-500/20 translate-x-1'
                      : 'text-neutral-600 hover:text-primary hover:bg-orange-50 hover:translate-x-1'
                  }`}
                >
                  <Icon className={`w-4 h-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 ${isActive ? 'text-white' : 'text-neutral-400 group-hover:text-primary'}`} />
                  <span className="transition-colors duration-300">{link.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Powered By Logo - Fixed at bottom with glassmorphism */}
        <div className="sticky bottom-0 pt-3 pb-1 mt-auto">
          <div className="backdrop-blur-md bg-white/60 border border-neutral-200/50 rounded-2xl px-4 py-3 flex flex-col items-center gap-1.5 shadow-sm hover:shadow-md hover:bg-white/80 transition-all duration-300">
            <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest block">
              Powered By
            </span>
            <img
              src={process.env.PUBLIC_URL + '/logo-big.svg'}
              alt="LearnLink Logo"
              className="h-6 w-auto opacity-70 hover:opacity-100 transition-opacity duration-300"
            />
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
