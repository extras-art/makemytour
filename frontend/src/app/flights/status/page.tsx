import React, { Suspense } from "react";
import FlightsTabShell from "@/components/layout/FlightsTabShell";
import FlightStatusDashboard from "@/features/flight-status/components/FlightStatusDashboard";

export default function FlightsStatusPage() {
  return (
    <FlightsTabShell>
      <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading flight status...</div>}>
        <FlightStatusDashboard />
      </Suspense>
    </FlightsTabShell>
  );
}
