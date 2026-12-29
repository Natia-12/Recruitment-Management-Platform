import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, CheckCheck, ChevronRight, Clock3 } from "lucide-react";
import api from "../services/api";

const formatTime = (date) => {
  if (!date) return "";

  const value = new Date(date);
  const difference = Date.now() - value.getTime();

  if (difference < 60000) return "Just now";
  if (difference < 3600000) return `${Math.floor(difference / 60000)}m ago`;
  if (difference < 86400000) return `${Math.floor(difference / 3600000)}h ago`;

  return value.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
};

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const wrapperRef = useRef(null);
  const navigate = useNavigate();

  const loadNotifications = useCallback(async () => {
    try {
      const [listResponse, countResponse] = await Promise.all([
        api.get("/notifications?limit=5"),
        api.get("/notifications/unread-count"),
      ]);

      setNotifications(listResponse.data.notifications || []);
      setUnreadCount(countResponse.data.unreadCount || 0);
      setError("");
    } catch {
      setError("Unable to load notifications.");
    }
  }, []);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => {
      loadNotifications();
    }, 0);

    const interval = window.setInterval(loadNotifications, 30000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, [loadNotifications]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      try {
        await api.patch(`/notifications/${notification._id}/read`);
        await loadNotifications();
      } catch {
        setError("Unable to update notification.");
      }
    }

    setOpen(false);
    navigate(notification.link || "/notifications");
  };

  const markAllRead = async () => {
    if (unreadCount === 0) return;

    setLoading(true);

    try {
      await api.patch("/notifications/read-all");
      await loadNotifications();
    } catch {
      setError("Unable to mark notifications as read.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-label="Open notifications"
        aria-expanded={open}
        className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-blue-50 hover:text-blue-700"
      >
        <Bell size={21} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-extrabold text-white ring-2 ring-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-3 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="font-extrabold text-slate-900">
                Notifications
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                {unreadCount} unread notification{unreadCount === 1 ? "" : "s"}
              </p>
            </div>

            <button
              type="button"
              onClick={markAllRead}
              disabled={loading || unreadCount === 0}
              className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 disabled:opacity-40"
            >
              <CheckCheck size={15} />
              Mark all read
            </button>
          </div>

          {error && (
            <p className="px-5 py-3 text-xs text-red-600">{error}</p>
          )}

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <Bell size={27} className="mx-auto text-slate-300" />
                <p className="mt-3 text-sm font-bold text-slate-700">
                  You're all caught up
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  New activity will appear here.
                </p>
              </div>
            ) : (
              notifications.map((notification) => (
                <button
                  type="button"
                  key={notification._id}
                  onClick={() => handleNotificationClick(notification)}
                  className={`flex w-full gap-3 border-b border-slate-50 px-5 py-4 text-left transition hover:bg-slate-50 ${
                    !notification.isRead ? "bg-blue-50/50" : ""
                  }`}
                >
                  <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-blue-600"
                    style={{
                      opacity: notification.isRead ? 0 : 1,
                    }}
                  />

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-slate-800">
                      {notification.title}
                    </span>

                    <span className="mt-1 block text-xs leading-5 text-slate-500">
                      {notification.message}
                    </span>

                    <span className="mt-2 flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock3 size={12} />
                      {formatTime(notification.createdAt)}
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>

          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-2 border-t border-slate-100 px-5 py-4 text-xs font-extrabold text-blue-700 transition hover:bg-blue-50"
          >
            View all notifications
            <ChevronRight size={15} />
          </Link>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;

