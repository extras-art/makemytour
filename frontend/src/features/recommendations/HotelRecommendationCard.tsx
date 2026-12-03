"use client";

import React from "react";
import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";
import { RecommendedHotelDto } from "@/types";
import HotelImageWithFallback from "@/features/hotels/HotelImageWithFallback";
import RecommendationReason from "./RecommendationReason";

interface HotelRecommendationCardProps {
  hotel: RecommendedHotelDto;
}

export default function HotelRecommendationCard({
  hotel,
}: HotelRecommendationCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs hover:shadow-md transition-shadow overflow-hidden flex flex-col">
      <div className="relative h-44 bg-slate-100">
        <HotelImageWithFallback
          src={hotel.imageUrl}
          alt={hotel.name}
          className="w-full h-full object-cover"
        />
        {hotel.guestRating != null && (
          <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-blue-600 text-white text-xs font-bold shadow">
            {Number(hotel.guestRating).toFixed(1)}
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase text-blue-600">
            {hotel.propertyType}
          </p>
          <h3 className="text-sm font-bold text-slate-900 line-clamp-1">
            {hotel.name}
          </h3>
          <p className="text-xs text-slate-500 flex items-center gap-1 line-clamp-1">
            <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            {hotel.location}
          </p>
          <p className="text-xs text-slate-600 line-clamp-2 pt-1">
            {hotel.shortDescription}
          </p>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-lg font-extrabold text-slate-900">
                ₹{Math.round(Number(hotel.pricePerNight)).toLocaleString("en-IN")}
              </span>
              <span className="text-[11px] text-slate-500"> / night</span>
            </div>
            <RecommendationReason reason={hotel.reason} />
          </div>

          <Link
            href={`/hotels/${hotel.id}`}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
          >
            View Hotel
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
