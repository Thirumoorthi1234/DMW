import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Bell, CheckSquare, Inbox } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';

export const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications();
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = async (notification) => {
    setIsOpen(false);
    if (!notification.is_read) {
      await markAsRead(notification.id);
    }
    if (notification.link) {
      navigate(notification.link);
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case 'success': return 'bg-green-50 text-green-700 border-green-100';
      case 'warning': return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'error': return 'bg-red-50 text-red-700 border-red-100';
      case 'info':
      default:
        return 'bg-blue-50 text-blue-700 border-blue-100';
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="notification-bell-btn relative p-2 text-neutral-500 hover:text-primary hover:bg-orange-50 rounded-xl transition-all duration-300"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5 transition-transform duration-300" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white ring-2 ring-white animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 md:w-96 glass-panel rounded-2xl shadow-xl overflow-hidden z-50 animate-scale-up origin-top-right">
          <div className="p-4 border-b border-neutral-100 flex items-center justify-between">
            <h3 className="font-bold text-neutral-800 text-sm">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="text-xs font-semibold text-primary hover:text-primary-600 flex items-center gap-1 transition-colors duration-300"
              >
                <CheckSquare className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-[300px] overflow-y-auto stagger-list">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-neutral-400">
                <Inbox className="w-8 h-8 mx-auto mb-2 text-neutral-300" />
                <p className="text-xs">No notifications yet</p>
              </div>
            ) : (
              notifications.slice(0, 10).map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleNotificationClick(n)}
                  className={`p-4 border-b border-neutral-50 hover:bg-neutral-50 cursor-pointer transition-colors flex gap-3 ${!n.is_read ? 'bg-primary-50/10 font-semibold' : ''}`}
                >
                  <div className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${!n.is_read ? 'bg-primary' : 'bg-transparent'}`} />
                  <div className="flex-1">
                    <p className="text-xs text-neutral-800 line-clamp-2">{n.message}</p>
                    <span className="text-[10px] text-neutral-400 mt-1 block">
                      {new Date(n.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          <Link
            to="/notifications"
            onClick={() => setIsOpen(false)}
            className="block text-center p-3 text-xs font-semibold text-neutral-600 hover:text-primary bg-neutral-50/50 hover:bg-neutral-50 border-t border-neutral-100 transition-colors"
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
