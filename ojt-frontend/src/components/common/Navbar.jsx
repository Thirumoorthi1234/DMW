import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, LogOut, Key, Settings, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from './NotificationBell';
import OJTLogoSVG from './OJTLogoSVG';

export const Navbar = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Close profile menu dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-700 border-red-200';
      case 'manager': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'trainer': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'user':
      default:
        return 'bg-primary-100 text-primary-700 border-primary-200';
    }
  };

  const handleLogout = async () => {
    setDropdownOpen(false);
    await logout();
  };

  if (!user) return null;

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-neutral-200/80 px-4 md:px-6 py-3 flex items-center justify-between">
      {/* Brand & Left Actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="p-1.5 text-neutral-500 hover:text-primary hover:bg-neutral-100 rounded-lg md:hidden transition-colors"
          aria-label="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Link to="/" className="flex items-center gap-2.5 group">
          <OJTLogoSVG
            size={36}
            className="flex-shrink-0 transition-all duration-300 group-hover:scale-105 group-hover:rotate-2 drop-shadow-sm"
          />
          <span className="font-bold text-lg text-neutral-900 tracking-tight hidden sm:block transition-colors duration-300 group-hover:text-primary leading-none">
            OJT <span className="text-primary">Portal</span>
          </span>
        </Link>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4">
        {/* Role Badge */}
        <span className={`px-2.5 py-0.5 border text-xs font-semibold rounded-full uppercase tracking-wider ${getRoleBadgeColor(user.role)}`}>
          {user.role}
        </span>

        {/* Notifications */}
        <NotificationBell />

        {/* Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 focus:outline-none"
            aria-label="Profile menu"
          >
            <div className="w-9 h-9 rounded-xl bg-primary-100 text-primary border border-primary-200 font-bold flex items-center justify-center overflow-hidden hover:opacity-90 transition-opacity">
              {user.profile_photo ? (
                <img src={user.profile_photo} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                user.name.charAt(0).toUpperCase()
              )}
            </div>
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-3 w-56 glass-panel rounded-2xl shadow-xl overflow-hidden z-50 animate-scale-up origin-top-right">
              {/* User Meta */}
              <div className="p-4 border-b border-neutral-100">
                <p className="font-bold text-neutral-800 text-sm truncate">{user.name}</p>
                <p className="text-xs text-neutral-400 truncate mt-0.5">{user.email}</p>
              </div>

              {/* Menu Links */}
              <div className="p-1.5">
                <button
                  onClick={() => { setDropdownOpen(false); navigate('/profile'); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-neutral-600 hover:text-primary hover:bg-orange-50 rounded-xl text-sm transition-all"
                >
                  <User className="w-4 h-4" />
                  My Profile
                </button>
                <button
                  onClick={() => { setDropdownOpen(false); navigate('/profile#password'); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-neutral-600 hover:text-primary hover:bg-orange-50 rounded-xl text-sm transition-all"
                >
                  <Key className="w-4 h-4" />
                  Change Password
                </button>
              </div>

              {/* Logout button */}
              <div className="p-1.5 border-t border-neutral-100 bg-neutral-50/50">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-red-500 hover:bg-red-50 rounded-xl text-sm transition-all font-semibold"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
