"use client";

import React from "react";

interface AircraftSilhouetteProps {
  aircraftName: string;
  cabinConfig: string;
  children: React.ReactNode;
}

export default function AircraftSilhouette({
  aircraftName,
  cabinConfig,
  children,
}: AircraftSilhouetteProps) {
  return (
    <div className="bg-sky-100/90 border border-sky-200 rounded-2xl p-4 sm:p-6 overflow-x-auto">
      <div className="min-w-[360px] max-w-[460px] mx-auto relative flex flex-col items-center">
        {/* Top Nose Cone + Cockpit Windshield */}
        <div className="w-full flex flex-col items-center">
          <svg
            viewBox="0 0 360 150"
            className="w-full h-auto block drop-shadow-xs"
            aria-hidden="true"
          >
            {/* White fuselage nose */}
            <path
              d="M 20 150 C 22 65, 115 8, 180 6 C 245 8, 338 65, 340 150 Z"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="2"
            />
            {/* Cockpit windshield panels (inspired by reference) */}
            <path
              d="M 176 34 L 136 62 L 146 78 L 176 58 Z"
              fill="#334155"
            />
            <path
              d="M 184 34 L 224 62 L 214 78 L 184 58 Z"
              fill="#334155"
            />
            <path
              d="M 131 66 L 106 90 L 116 102 L 141 82 Z"
              fill="#475569"
            />
            <path
              d="M 229 66 L 254 90 L 244 102 L 219 82 Z"
              fill="#475569"
            />
            {/* Subtle cabin divider line */}
            <line
              x1="28"
              y1="148"
              x2="332"
              y2="148"
              stroke="#e2e8f0"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Fuselage Body + Swept Wings */}
        <div className="relative w-full bg-white border-x border-slate-300 px-3 sm:px-5 py-4 shadow-sm">
          {/* Left Wing */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute -left-24 top-1/3 w-24 h-44 bg-gradient-to-l from-white to-slate-100 border border-slate-300 -skew-y-12 rounded-l-xl shadow-xs pointer-events-none"
          />
          {/* Right Wing */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute -right-24 top-1/3 w-24 h-44 bg-gradient-to-r from-white to-slate-100 border border-slate-300 skew-y-12 rounded-r-xl shadow-xs pointer-events-none"
          />

          <div className="text-center pb-3 mb-3 border-b border-slate-100">
            <p className="text-xs font-bold text-slate-700">{aircraftName}</p>
            <p className="text-[11px] text-slate-400">
              Layout {cabinConfig} · Front of Aircraft
            </p>
          </div>

          {children}
        </div>

        {/* Tail Cone + Stabilizer */}
        <div className="w-full flex flex-col items-center">
          <svg
            viewBox="0 0 360 110"
            className="w-full h-auto block"
            aria-hidden="true"
          >
            {/* Left & Right horizontal stabilizers */}
            <path
              d="M 55 45 L 0 85 L 0 105 L 95 85 Z"
              fill="#e2e8f0"
              stroke="#cbd5e1"
              strokeWidth="1.5"
            />
            <path
              d="M 305 45 L 360 85 L 360 105 L 265 85 Z"
              fill="#e2e8f0"
              stroke="#cbd5e1"
              strokeWidth="1.5"
            />
            {/* Tapered white tail */}
            <path
              d="M 20 0 C 35 65, 110 104, 180 106 C 250 104, 325 65, 340 0 Z"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="2"
            />
            {/* Vertical tail fin */}
            <rect
              x="168"
              y="32"
              width="24"
              height="68"
              rx="12"
              fill="#94a3b8"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
