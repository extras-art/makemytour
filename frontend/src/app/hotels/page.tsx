"use client";

import React from "react";
import TravelServiceBar from "@/components/layout/TravelServiceBar";
import HotelSearchPanel from "@/features/hotels/HotelSearchPanel";

export default function HotelsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      <TravelServiceBar />
      <HotelSearchPanel />
    </div>
  );
}
