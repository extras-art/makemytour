"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { Plane, Briefcase, LogOut, User } from "lucide-react";
import { RootState } from "@/store/store";
import { logout, setAuthModalOpen } from "@/store/authSlice";
import { resetTrackerOnLogout } from "@/store/flightTrackerSlice";
import { logoutUser } from "@/services/authService";

export default function Navbar() {
  const pathname = usePathname();
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);
  const isAdmin = user?.role === "ROLE_ADMIN";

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
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="p-1.5 bg-blue-600 text-white rounded-lg">
              <Plane className="w-5 h-5" />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              MakeMy<span className="text-blue-600">Tour</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link
              href="/flights"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                pathname === "/" || pathname?.startsWith("/flights")
                  ? "text-blue-600 bg-blue-50"
                  : "text-slate-700 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Plane className="w-4 h-4" />
              <span>Flights</span>
            </Link>
            <Link
              href="/hotels"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                pathname?.startsWith("/hotels")
                  ? "text-blue-600 bg-blue-50 font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              Hotels
            </Link>
            <Link
              href="/my-trips"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                pathname === "/my-trips"
                  ? "text-blue-600 bg-blue-50 font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>My Trips</span>
            </Link>
            {isAdmin && (
              <>
                <Link
                  href="/admin/pricing"
                  className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    pathname === "/admin/pricing"
                      ? "text-blue-600 bg-blue-50"
                      : "text-slate-700 hover:text-blue-600 hover:bg-blue-50/60"
                  }`}
                >
                  Admin Pricing
                </Link>
                <Link
                  href="/admin/refunds"
                  className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    pathname === "/admin/refunds"
                      ? "text-blue-600 bg-blue-50"
                      : "text-slate-700 hover:text-blue-600 hover:bg-blue-50/60"
                  }`}
                >
                  Refund Management
                </Link>
                <Link
                  href="/admin/reviews"
                  className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    pathname === "/admin/reviews"
                      ? "text-blue-600 bg-blue-50"
                      : "text-slate-700 hover:text-blue-600 hover:bg-blue-50/60"
                  }`}
                >
                  Review Management
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/flights"
            className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold"
          >
            <Plane className="w-3.5 h-3.5" />
            <span>Flights</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-2.5">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                <User className="w-3.5 h-3.5 text-blue-600" />
                <span>{user.name}</span>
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
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => dispatch(setAuthModalOpen(true))}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              Login or Create Account
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
