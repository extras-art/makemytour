"use client";

import React from "react";
import Link from "next/link";
import { Shield } from "lucide-react";

interface AdminNavigationProps {
  pathname: string | null;
  variant?: "desktop" | "mobile";
  onNavigate?: () => void;
}

const ADMIN_LINKS = [
  { href: "/admin/pricing", label: "Admin Pricing" },
  { href: "/admin/refunds", label: "Refund Management" },
  { href: "/admin/reviews", label: "Review Management" },
];

export default function AdminNavigation({
  pathname,
  variant = "desktop",
  onNavigate,
}: AdminNavigationProps) {
  if (variant === "mobile") {
    return (
      <div className="pt-3 border-t border-slate-200 space-y-1.5">
        <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5" />
          Admin Tools
        </p>
        {ADMIN_LINKS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`block px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                active
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <div
      aria-label="Administrator navigation"
      className="hidden lg:flex items-center gap-1 bg-slate-100/80 border border-slate-200 rounded-xl px-1.5 py-1"
    >
      <span className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-blue-700">
        <Shield className="w-3 h-3" />
        Admin
      </span>
      {ADMIN_LINKS.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              active
                ? "bg-white text-blue-600 shadow-xs"
                : "text-slate-700 hover:text-blue-600 hover:bg-white/70"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
