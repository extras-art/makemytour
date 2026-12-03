import React from "react";
import Link from "next/link";
import { Plane } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <Plane className="w-4 h-4 text-blue-600" />
          <span className="font-bold text-slate-800">MakeMyTour</span>
          <span>• Travel Booking &amp; Live Flight Status Platform</span>
        </div>
        <div className="flex items-center gap-5">
          <Link href="/" className="hover:text-blue-600">
            Home
          </Link>
          <Link href="/flight-status" className="hover:text-blue-600">
            Flight Status
          </Link>
          <span>© {new Date().getFullYear()} MakeMyTour</span>
        </div>
      </div>
    </footer>
  );
}
