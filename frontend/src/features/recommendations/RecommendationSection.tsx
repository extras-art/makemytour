"use client";

import React, { useEffect, useState } from "react";
import { Building2, Compass, Plane, Loader2 } from "lucide-react";
import { fetchGeneralRecommendations } from "@/services/recommendationService";
import { RecommendationsResponseDto } from "@/types";
import HotelRecommendationCard from "./HotelRecommendationCard";
import DestinationRecommendationCard from "./DestinationRecommendationCard";
import FlightRecommendationCard from "./FlightRecommendationCard";

export type RecommendationSectionKey = "hotels" | "destinations" | "flights";

interface RecommendationSectionProps {
  sections?: RecommendationSectionKey[];
  embedded?: boolean;
}

export default function RecommendationSection({
  sections = ["hotels", "destinations", "flights"],
  embedded = false,
}: RecommendationSectionProps) {
  const [data, setData] = useState<RecommendationsResponseDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchGeneralRecommendations()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex items-center justify-center text-sm text-slate-500 gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
        Loading travel recommendations...
      </div>
    );
  }

  if (!data) return null;

  const showHotels = sections.includes("hotels") && data.hotels.length > 0;
  const showDestinations =
    sections.includes("destinations") && data.destinations.length > 0;
  const showFlights = sections.includes("flights") && data.flights.length > 0;

  if (!showHotels && !showDestinations && !showFlights) return null;

  const wrapperClass = embedded
    ? "space-y-8"
    : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12";

  return (
    <div className={wrapperClass}>
      {/* A. Recommended Hotels */}
      {showHotels && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-600" />
                Recommended Hotels
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Top-rated properties across popular Indian destinations
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.hotels.map((hotel) => (
              <HotelRecommendationCard key={hotel.id} hotel={hotel} />
            ))}
          </div>
        </section>
      )}

      {/* B. Popular Destinations */}
      {showDestinations && (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <Compass className="w-5 h-5 text-blue-600" />
              Popular Destinations
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Curated getaways for beaches, heritage, hills and city breaks
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.destinations.map((dest) => (
              <DestinationRecommendationCard key={dest.name} destination={dest} />
            ))}
          </div>
        </section>
      )}

      {/* C. Recommended Flights */}
      {showFlights && (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <Plane className="w-5 h-5 text-blue-600" />
              Recommended Flights
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Upcoming available flights with live dynamic fares
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.flights.map((flight) => (
              <FlightRecommendationCard key={flight.id} flight={flight} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
