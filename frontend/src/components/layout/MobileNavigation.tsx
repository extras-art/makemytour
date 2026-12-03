"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import {
  X,
  Plane,
  Hotel,
  Briefcase,
  Activity,
  LogOut,
  User,
} from "lucide-react";
import { UserDto } from "@/types";
import AdminNavigation from "./AdminNavigation";

interface MobileNavigationProps {
  open: boolean;
  pathname: string | null;
  user: UserDto | null;
  hydrated: boolean;
  onClose: () => void;
  onOpenLogin: () => void;
  onLogout: () => void;
}

export default function MobileNavigation({
  open,
  pathname,
  user,
  hydrated,
  onClose,
  onOpenLogin,
  onLogout,
}: MobileNavigationProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const isAdmin = hydrated && user?.role === "ROLE_ADMIN";

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <nav
        aria-label="Mobile navigation"
        className="fixed top-0 right-0 bottom-0 w-72 max-w-[85vw] bg-white shadow-2xl border-l border-slate-200 flex flex-col justify-between overflow-y-auto p-4"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <span className="text-lg font-extrabold text-slate-900">
              MakeMy<span className="text-blue-600">Tour</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-1">
            <Link
              href="/"
              onClick={onClose}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                pathname === "/" || pathname?.startsWith("/flights")
                  ? "bg-blue-50 text-blue-600"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Plane className="w-4 h-4" />
              <span>Flights</span>
            </Link>
            <Link
              href="/hotels"
              onClick={onClose}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                pathname?.startsWith("/hotels")
                  ? "bg-blue-50 text-blue-600"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Hotel className="w-4 h-4" />
              <span>Hotels</span>
            </Link>
            <Link
              href="/flights/status"
              onClick={onClose}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                pathname?.startsWith("/flights/status") ||
                pathname === "/flight-status"
                  ? "bg-blue-50 text-blue-600"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>Flight Status</span>
            </Link>

            {hydrated && user ? (
              <Link
                href="/my-trips"
                onClick={onClose}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                  pathname === "/my-trips"
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Briefcase className="w-4 h-4" />
                <span>My Trips</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLogin();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 text-left"
              >
                <Briefcase className="w-4 h-4" />
                <span>My Trips (Sign in)</span>
              </button>
            )}
          </div>

          {isAdmin && (
            <AdminNavigation
              pathname={pathname}
              variant="mobile"
              onNavigate={onClose}
            />
          )}
        </div>

        <div className="pt-4 border-t border-slate-200 space-y-2.5">
          {hydrated && user ? (
            <>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700">
                <User className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="truncate">{user.name}</span>
                {isAdmin && (
                  <span className="ml-auto px-1.5 py-0.5 rounded bg-blue-600 text-white text-[10px]">
                    ADMIN
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-slate-700"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLogin();
              }}
              className="w-full px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
            >
              Login or Create Account
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}
