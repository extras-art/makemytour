"use client";

import React from "react";
import Link from "next/link";
import { Compass, ArrowRight } from "lucide-react";
import { PopularDestinationDto } from "@/types";
import HotelImageWithFallback from "@/features/hotels/HotelImageWithFallback";
import RecommendationReason from "./RecommendationReason";

interface DestinationRecommendationCardProps {
  destination: PopularDestinationDto;
}

export default function DestinationRecommendationCard({
  destination,
}: DestinationRecommendationCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs hover:shadow-md transition-shadow overflow-hidden flex flex-col">
      <div className="relative h-40 bg-slate-100">
        <HotelImageWithFallback
          src={destination.imageUrl}
          alt={destination.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/75 to-transparent p-3">
          <h3 className="text-base font-extrabold text-white flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-blue-300" />
            {destination.name}
          </h3>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <p className="text-xs text-slate-600 line-clamp-2">
          {destination.shortDescription}
        </p>

        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <RecommendationReason reason={destination.reason} />

          <Link
            href={`/hotels?destination=${encodeURIComponent(
              destination.searchQuery
            )}`}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold transition-colors"
          >
            Explore Hotels
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
