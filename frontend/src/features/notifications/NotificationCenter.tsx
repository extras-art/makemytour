"use client";

import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Bell, CheckCheck, Trash2, X, Plane, Volume2, VolumeX } from "lucide-react";
import { RootState } from "@/store/store";
import {
  clearNotificationsLocal,
  markAllNotificationsReadLocal,
  markNotificationReadLocal,
  setBrowserAlertsEnabled,
} from "@/store/flightTrackerSlice";
import {
  clearNotificationsApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
} from "@/services/flightStatusService";
import { formatTime } from "@/lib/formatters";
import { FlightNotificationDto } from "@/types";

export default function NotificationCenter() {
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);
  const notifications = useSelector((s: RootState) => s.flightTracker.notifications);
  const browserAlertsEnabled = useSelector((s: RootState) => s.flightTracker.browserAlertsEnabled);

  const [open, setOpen] = useState(false);
  const [permission, setPermission] = useState<string>("default");
  const [toast, setToast] = useState<FlightNotificationDto | null>(null);
  const [lastToastId, setLastToastId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
      if (Notification.permission === "granted") {
        dispatch(setBrowserAlertsEnabled(true));
      }
    }
  }, [dispatch]);

  useEffect(() => {
    if (notifications.length > 0) {
      const latest = notifications[0];
      if (!latest.read && String(latest.id) !== lastToastId) {
        setLastToastId(String(latest.id));
        setToast(latest);
        const timer = setTimeout(() => setToast(null), 6000);
        return () => clearTimeout(timer);
      }
    }
  }, [notifications, lastToastId]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleEnableBrowserAlerts = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    const perm = await Notification.requestPermission();
    setPermission(perm);
    if (perm === "granted") {
      dispatch(setBrowserAlertsEnabled(true));
    }
  };

  const handleMarkRead = async (id: string) => {
    dispatch(markNotificationReadLocal(String(id)));
    if (user && /^\d+$/.test(String(id))) {
      try {
        await markNotificationReadApi(String(id));
      } catch {
        // ignore
      }
    }
  };

  const handleMarkAllRead = async () => {
    dispatch(markAllNotificationsReadLocal());
    if (user) {
      try {
        await markAllNotificationsReadApi();
      } catch {
        // ignore
      }
    }
  };

  const handleClear = async () => {
    dispatch(clearNotificationsLocal());
    if (user) {
      try {
        await clearNotificationsApi();
      } catch {
        // ignore
      }
    }
  };

  return (
    <div className="relative flex items-center gap-2">
      {toast && (
        <div className="fixed top-20 right-5 z-50 w-80 sm:w-96 bg-white rounded-xl border border-slate-200 shadow-xl p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                <Plane className="w-4 h-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                  Flight Alert
                </p>
                <p className="text-sm font-bold text-slate-900">{toast.title}</p>
              </div>
            </div>
            <button
              onClick={() => setToast(null)}
              className="text-slate-400 hover:text-slate-600 p-1"
              aria-label="Close alert"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">{toast.message}</p>
          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">{formatTime(toast.createdAt)}</span>
            <button
              onClick={() => {
                handleMarkRead(String(toast.id));
                setToast(null);
              }}
              className="text-blue-600 font-semibold hover:underline"
            >
              Mark as read
            </button>
          </div>
        </div>
      )}

      {permission === "default" && (
        <button
          type="button"
          onClick={handleEnableBrowserAlerts}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
        >
          <Bell className="w-3.5 h-3.5 text-blue-600" />
          <span>Enable Browser Alerts</span>
        </button>
      )}

      {permission === "granted" && (
        <button
          type="button"
          onClick={() => dispatch(setBrowserAlertsEnabled(!browserAlertsEnabled))}
          className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${
            browserAlertsEnabled
              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
              : "bg-slate-100 border-slate-200 text-slate-500"
          }`}
        >
          {browserAlertsEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>{browserAlertsEnabled ? "Alerts On" : "Muted"}</span>
        </button>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative p-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
        aria-label="Notification Center"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-11 w-80 sm:w-96 bg-white rounded-xl border border-slate-200 shadow-xl z-50 overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Notifications</h4>
              <p className="text-[11px] text-slate-500">
                {unreadCount} unread • {notifications.length} total
              </p>
            </div>
            {notifications.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Mark all read</span>
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No flight notifications yet. Updates for your tracked flights will appear here.
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleMarkRead(String(n.id))}
                  className={`p-3.5 cursor-pointer hover:bg-slate-50 transition-colors ${
                    !n.read ? "bg-blue-50/40" : "bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {!n.read && <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />}
                      <p className="text-xs font-bold text-slate-900 truncate">{n.title}</p>
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {formatTime(n.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</p>
                  <div className="mt-1.5 flex items-center gap-2 text-[10px] text-slate-500">
                    <span className="font-semibold text-slate-700">{n.flightNumber}</span>
                    <span>•</span>
                    <span>{n.status}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
