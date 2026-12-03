import React from "react";
import FlightsTabShell from "@/components/layout/FlightsTabShell";
import FlightSearchPanel from "@/features/flight-search/FlightSearchPanel";

export default function FlightsPage() {
  return (
    <FlightsTabShell>
      <FlightSearchPanel />
    </FlightsTabShell>
  );
}
