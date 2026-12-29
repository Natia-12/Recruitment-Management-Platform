import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  CheckCheck,
  Clock3,
  ExternalLink,
  RefreshCw,
} from "lucide-react";

import api from "../services/api";

const formatDate = (date) => {
  if (!date) return "Recently";

  return new Date(date).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const Notifications = () => {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadNotifications = useCallback(async () => {
    try {
      const response = await api.get("/notifications?limit=50");

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your notifications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadNotifications();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadNotifications]);

  const markAsRead = async (notification) => {
    if (notification.isRead) {
      navigate(notification.link || "/notifications");
      return;
    }

    try {
      await api.patch(`/notifications/${notification._id}/read`);
      await loadNotifications();
      navigate(notification.link || "/notifications");
    } catch {
      setError("Unable to update this notification.");
    }
  };

  const markAllRead = async () => {
    if (unreadCount === 0) return;

    try {
      await api.patch("/notifications/read-all");
      await loadNotifications();
    } catch {
      setError("Unable to mark notifications as read.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FC]">
      <header className="border-b border-slate-100 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
          <Link
            to="/"
            className="text-xl font-extrabold tracking-tight text-blue-700"
          >
            HireConnect<span className="text-orange-500">.</span>
          </Link>

          <Link
            to={-1}
            onClick={(event) => {
              event.preventDefault();
              navigate(-1);
            }}
            className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700"
          >
            <ArrowLeft size={17} />
            Go back
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10">
        <section className="flex flex-col justify-between gap-5 rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 p-7 text-white shadow-sm sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-white/15 p-4">
              <Bell size={28} />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold">
                Notifications
              </h1>
              <p className="mt-1 text-sm text-blue-100">
                Stay updated on your recruitment activity.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-white/15 px-5 py-3">
            <p className="text-xs text-blue-100">Unread notifications</p>
            <p className="mt-1 text-2xl font-extrabold">{unreadCount}</p>
          </div>
        </section>

        <section className="mt-7 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-extrabold text-slate-900">
                Recent activity
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Your latest account updates and application activity.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={loadNotifications}
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                <RefreshCw size={14} />
                Refresh
              </button>

              <button
                type="button"
                onClick={markAllRead}
                disabled={unreadCount === 0}
                className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 disabled:opacity-40"
              >
                <CheckCheck size={14} />
                Mark all read
              </button>
            </div>
          </div>

          {error && (
            <div className="m-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="p-16 text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
              <p className="mt-4 text-sm text-slate-500">
                Loading notifications...
              </p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Bell size={28} />
              </div>
              <h3 className="mt-5 font-extrabold text-slate-900">
                No notifications yet
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Updates about applications and recruitment activity will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`flex flex-col gap-4 px-6 py-5 transition sm:flex-row sm:items-start sm:justify-between ${
                    !notification.isRead ? "bg-blue-50/40" : "bg-white"
                  }`}
                >
                  <div className="flex min-w-0 gap-4">
                    <div className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                      <Bell size={20} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-extrabold text-slate-900">
                          {notification.title}
                        </h3>

                        {!notification.isRead && (
                          <span className="rounded-full bg-blue-100 px-2 py-1 text-[10px] font-extrabold uppercase text-blue-700">
                            New
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {notification.message}
                      </p>

                      <p className="mt-3 flex items-center gap-1 text-xs text-slate-400">
                        <Clock3 size={13} />
                        {formatDate(notification.createdAt)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => markAsRead(notification)}
                    className="flex shrink-0 items-center gap-2 self-start rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-blue-700 transition hover:border-blue-200 hover:bg-blue-50"
                  >
                    {notification.isRead ? "Open" : "Mark read & open"}
                    <ExternalLink size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Notifications;

