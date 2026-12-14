import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { formatRelativeTime } from '../../lib/format';
import type { NotificationItem } from '../../types';

interface NotificationMenuProps {
  notifications: NotificationItem[];
  unreadCount: number;
  onMarkNotificationsRead: () => void;
}

export function NotificationMenu({
  notifications,
  unreadCount,
  onMarkNotificationsRead,
}: NotificationMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open]);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next && unreadCount > 0) {
      onMarkNotificationsRead();
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Notifications"
        aria-expanded={open}
        className="relative inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer"
      >
        <Bell className="w-4 h-4" strokeWidth={1.5} />
        {unreadCount > 0 && (
          <span className="w-2 h-2 rounded-full bg-brand-rose absolute top-1.5 right-1.5" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant shadow-lg p-4 z-50">
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Notifications
            </span>
            <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {notifications.length === 0 ? 'Empty' : `${notifications.length} recent`}
            </span>
          </div>
          {notifications.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant py-3 text-center">
              No activity notifications yet.
            </p>
          ) : (
            <div className="flex flex-col gap-3 max-h-72 overflow-y-auto">
              {notifications.map((n) => (
                <div key={n.id} className="flex items-start gap-2.5">
                  <Avatar src={n.actorAvatar} name={n.actorName} size="xs" className="mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                      {n.message}
                    </p>
                    <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {formatRelativeTime(n.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
