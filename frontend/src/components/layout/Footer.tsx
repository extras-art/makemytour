import React from "react";
import Link from "next/link";
import { Plane } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-2 text-center sm:text-left">
          <Plane className="w-4 h-4 text-blue-600 shrink-0" />
          <span className="font-bold text-slate-800">MakeMyTour</span>
          <span>• Flights, Hotels &amp; Live Travel Platform</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-5">
          <Link href="/" className="hover:text-blue-600 font-medium">
            Flights
          </Link>
          <Link href="/hotels" className="hover:text-blue-600 font-medium">
            Hotels
          </Link>
          <Link href="/flights/status" className="hover:text-blue-600 font-medium">
            Flight Status
          </Link>
          <span>© {new Date().getFullYear()} MakeMyTour</span>
        </div>
      </div>
    </footer>
  );
}
