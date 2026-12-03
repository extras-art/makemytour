"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { Plane, Briefcase, LogOut, User, Menu } from "lucide-react";
import { RootState } from "@/store/store";
import { logout, setAuthModalOpen } from "@/store/authSlice";
import { resetTrackerOnLogout } from "@/store/flightTrackerSlice";
import { logoutUser } from "@/services/authService";
import AdminNavigation from "./AdminNavigation";
import MobileNavigation from "./MobileNavigation";

export default function Navbar() {
  const pathname = usePathname();
  const dispatch = useDispatch();
  const { user, hydrated } = useSelector((s: RootState) => s.auth);
  const isAdmin = hydrated && user?.role === "ROLE_ADMIN";
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch {
      // ignore
    }
    dispatch(logout());
    dispatch(resetTrackerOnLogout());
  };

  return (
    <>
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Left: Brand Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="p-1.5 bg-blue-600 text-white rounded-lg">
              <Plane className="w-5 h-5" />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              MakeMy<span className="text-blue-600">Tour</span>
            </span>
          </Link>

          {/* Right: My Trips + Admin Tools (Admin only) + Account Controls */}
          <div className="flex items-center gap-2.5">
            {hydrated && user ? (
              <Link
                href="/my-trips"
                className={`hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                  pathname === "/my-trips"
                    ? "text-blue-600 bg-blue-50"
                    : "text-slate-700 hover:text-blue-600 hover:bg-slate-50"
                }`}
              >
                <Briefcase className="w-4 h-4 text-blue-600" />
                <span>My Trips</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => dispatch(setAuthModalOpen(true))}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <Briefcase className="w-4 h-4 text-slate-500" />
                <span>My Trips</span>
              </button>
            )}

            {isAdmin && (
              <AdminNavigation pathname={pathname} variant="desktop" />
            )}

            {hydrated && user ? (
              <div className="hidden md:flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                  <User className="w-3.5 h-3.5 text-blue-600" />
                  <span className="max-w-[110px] truncate">{user.name}</span>
                  {isAdmin && (
                    <span className="px-1.5 py-0.5 rounded bg-blue-600 text-white text-[10px]">
                      ADMIN
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => dispatch(setAuthModalOpen(true))}
                className="hidden md:inline-flex px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Login / Sign Up
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <MobileNavigation
        open={mobileOpen}
        pathname={pathname}
        user={user}
        hydrated={hydrated}
        onClose={() => setMobileOpen(false)}
        onOpenLogin={() => dispatch(setAuthModalOpen(true))}
        onLogout={handleLogout}
      />
    </>
  );
}
