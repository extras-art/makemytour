"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Radio } from "lucide-react";
import TravelServiceBar from "./TravelServiceBar";

export default function FlightsTabShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isStatus = pathname?.startsWith("/flights/status");

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-4 sm:px-6 pb-16">
      <div className="max-w-6xl mx-auto space-y-6">
        <TravelServiceBar />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Flights</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Search domestic flights or track live flight status updates.
            </p>
          </div>

          <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm self-start sm:self-auto">
            <Link
              href="/flights"
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                !isStatus
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search Flights</span>
            </Link>
            <Link
              href="/flights/status"
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                isStatus
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Flight Status</span>
            </Link>
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}
