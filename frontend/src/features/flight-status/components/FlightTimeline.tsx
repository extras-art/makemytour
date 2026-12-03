"use client";

import React from "react";
import { Check, XCircle } from "lucide-react";
import { FlightStatusEnum } from "@/types";

const STAGES: { key: FlightStatusEnum; label: string }[] = [
  { key: "SCHEDULED", label: "Scheduled" },
  { key: "BOARDING", label: "Boarding" },
  { key: "DEPARTED", label: "Departed" },
  { key: "IN_AIR", label: "In Air" },
  { key: "LANDED", label: "Landed" },
];

function getStageIndex(status: FlightStatusEnum): number {
  switch (status) {
    case "SCHEDULED":
    case "ON_TIME":
    case "DELAYED":
      return 0;
    case "BOARDING":
      return 1;
    case "DEPARTED":
      return 2;
    case "IN_AIR":
      return 3;
    case "LANDED":
      return 4;
    case "CANCELLED":
    default:
      return -1;
  }
}

export default function FlightTimeline({ status }: { status: FlightStatusEnum }) {
  if (status === "CANCELLED") {
    return (
      <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-800">
        <XCircle className="w-4 h-4 text-red-600 shrink-0" />
        <span>Flight progression stopped because this flight was cancelled.</span>
      </div>
    );
  }

  const activeIdx = getStageIndex(status);
  const isDelayed = status === "DELAYED";
  const isLanded = status === "LANDED";

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      {STAGES.map((stage, idx) => {
        const completed = idx < activeIdx || (isLanded && idx === 4);
        const current = idx === activeIdx && !isLanded;

        return (
          <React.Fragment key={stage.key}>
            <div className="flex md:flex-col items-center gap-3 md:gap-1.5">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border ${
                  completed
                    ? "bg-emerald-600 border-emerald-600 text-white"
                    : current && isDelayed
                    ? "bg-amber-500 border-amber-500 text-white"
                    : current
                    ? "bg-blue-600 border-blue-600 text-white"
                    : "bg-slate-100 border-slate-300 text-slate-400"
                }`}
              >
                {completed ? <Check className="w-4 h-4" /> : idx + 1}
              </div>
              <div className="md:text-center">
                <p
                  className={`text-xs font-semibold ${
                    completed
                      ? "text-emerald-700"
                      : current && isDelayed
                      ? "text-amber-800"
                      : current
                      ? "text-blue-700"
                      : "text-slate-400"
                  }`}
                >
                  {stage.label}
                </p>
                {current && (
                  <p className="text-[10px] text-slate-500">
                    {isDelayed ? "Delayed" : "Current"}
                  </p>
                )}
              </div>
            </div>
            {idx < STAGES.length - 1 && (
              <div
                className={`hidden md:block flex-1 h-0.5 ${
                  idx < activeIdx ? "bg-emerald-500" : "bg-slate-200"
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
