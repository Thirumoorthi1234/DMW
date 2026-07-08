import React, { useEffect } from 'react';
import { BellRing, Check, CheckSquare, AlertCircle } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const NotificationsPage = () => {
  const { notifications, loading, markAsRead, markAllAsRead } = useNotifications();

  useEffect(() => {
    // Proactively mark all as read on loading the page
    if (notifications.length > 0 && notifications.some(n => !n.is_read)) {
      markAllAsRead();
    }
  }, [notifications, markAllAsRead]);

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Notifications</h1>
          <p className="text-xs text-neutral-500 mt-1">Audit log adjustments, program approvals, and certificates announcements inbox.</p>
        </div>
        {notifications.some((n) => !n.is_read) && (
          <button
            onClick={markAllAsRead}
            className="btn-secondary w-full sm:w-auto text-xs uppercase tracking-wider font-bold py-2.5 flex items-center justify-center gap-1.5"
          >
            <CheckSquare className="w-4 h-4 text-neutral-500" />
            Mark All Read
          </button>
        )}
      </div>

      {/* Database notification alerts */}
      <div className="dashboard-card space-y-3.5">
        {loading ? (
          <div className="py-12"><LoadingSpinner size="lg" /></div>
        ) : notifications.length === 0 ? (
          <div className="py-12 text-center text-neutral-400 space-y-2">
            <BellRing className="w-12 h-12 mx-auto text-neutral-200 mb-2 animate-swing" />
            <p className="text-sm font-semibold">Your notification center is clear.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => {
                  if (!n.is_read) markAsRead(n.id);
                }}
                className={`p-4 border rounded-2xl transition-all cursor-pointer flex items-start gap-4 hover:shadow-sm ${
                  n.is_read 
                    ? 'bg-white border-neutral-200/80 text-neutral-600' 
                    : 'bg-orange-50/20 border-orange-200 text-neutral-800'
                }`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  n.is_read ? 'bg-neutral-100 text-neutral-400' : 'bg-orange-100 text-primary'
                }`}>
                  <BellRing className="w-4.5 h-4.5" />
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs">{n.title || 'System Notification'}</span>
                    <span className="text-[9px] text-neutral-400 font-semibold">{new Date(n.created_at).toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-neutral-500 leading-relaxed">{n.message}</p>
                </div>

                {!n.is_read && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      markAsRead(n.id);
                    }}
                    className="p-1 hover:bg-neutral-100 rounded-lg text-neutral-400 hover:text-neutral-600 transition-colors"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
