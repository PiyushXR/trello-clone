import { useRef, useState } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useClickOutside } from '../../hooks/useClickOutside';
import { useNotifications } from '../../hooks/useNotifications';
import { formatRelativeTime } from '../../utils/formatDate';
import Spinner from '../ui/Spinner';

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const navigate = useNavigate();
  const { notifications, unreadCount, isLoading, markAsRead, markAllAsRead } = useNotifications();

  useClickOutside(containerRef, () => setIsOpen(false), isOpen);

  const handleNotificationClick = (notification) => {
    if (!notification.read) markAsRead(notification._id);
    if (notification.link) navigate(notification.link);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="btn-icon relative"
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-coral-500 px-1 text-[10px] font-semibold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 z-40 mt-2 w-80 max-h-96 overflow-y-auto rounded-xl border border-paper-300 bg-paper-50 shadow-pop animate-scale-in origin-top-right">
          <div className="flex items-center justify-between border-b border-paper-200 px-4 py-3">
            <h3 className="font-display text-sm font-semibold text-ink-800">Notifications</h3>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="flex items-center gap-1 text-xs font-medium text-ink-400 hover:text-ink-700"
              >
                <CheckCheck size={13} /> Mark all read
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner size="sm" />
            </div>
          ) : notifications.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-ink-300">
              You&apos;re all caught up.
            </p>
          ) : (
            <ul>
              {notifications.map((notification) => (
                <li key={notification._id}>
                  <button
                    type="button"
                    onClick={() => handleNotificationClick(notification)}
                    className={`flex w-full items-start gap-2 border-b border-paper-100 px-4 py-3 text-left text-sm transition-colors hover:bg-paper-100 ${
                      !notification.read ? 'bg-amber-50/50' : ''
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                        !notification.read ? 'bg-amber-400' : 'bg-transparent'
                      }`}
                    />
                    <span className="flex-1 min-w-0">
                      <span className="block text-ink-700 leading-snug">
                        {notification.message}
                      </span>
                      <span className="block text-xs text-ink-300 mt-0.5">
                        {formatRelativeTime(notification.createdAt)}
                      </span>
                    </span>
                    {notification.read && <Check size={14} className="mt-1 text-ink-200 shrink-0" />}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
