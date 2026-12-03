"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Star,
  Heart,
  CheckCircle2,
  Coffee,
  Sparkles,
  Images,
} from "lucide-react";
import { HotelSearchResultDto } from "@/types";
import HotelImageWithFallback from "./HotelImageWithFallback";

interface HotelCardProps {
  hotel: HotelSearchResultDto;
  checkIn: string;
  checkOut: string;
  rooms: number;
  adults: number;
  childrenCount: number;
}

function formatINR(val: number) {
  return `₹${Math.round(Number(val || 0)).toLocaleString("en-IN")}`;
}

export default function HotelCard({
  hotel,
  checkIn,
  checkOut,
  rooms,
  adults,
  childrenCount,
}: HotelCardProps) {
  const [saved, setSaved] = useState(false);

  const detailHref = `/hotels/${hotel.id}?checkIn=${encodeURIComponent(
    checkIn
  )}&checkOut=${encodeURIComponent(checkOut)}&rooms=${rooms}&adults=${adults}&children=${childrenCount}`;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs hover:shadow-md transition-shadow overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4">
        {/* LEFT: Property Image */}
        <div className="md:col-span-4 relative h-52 md:h-56 rounded-xl overflow-hidden bg-slate-100">
          <HotelImageWithFallback
            src={hotel.primaryImageUrl}
            alt={hotel.name}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => setSaved((s) => !s)}
            aria-label={saved ? "Remove from wishlist" : "Save property"}
            className="absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 hover:bg-white shadow-sm text-slate-700"
          >
            <Heart
              className={`w-4 h-4 ${
                saved ? "fill-red-500 text-red-500" : "text-slate-600"
              }`}
            />
          </button>
          {hotel.galleryImages && hotel.galleryImages.length > 1 && (
            <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900/70 text-white text-[11px] font-medium">
              <Images className="w-3 h-3" />
              {hotel.galleryImages.length} photos
            </span>
          )}
        </div>

        {/* MIDDLE: Hotel Information */}
        <div className="md:col-span-5 flex flex-col justify-between space-y-2.5">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                {hotel.propertyType}
              </span>
              <div className="flex items-center gap-0.5 text-amber-500">
                {Array.from({ length: hotel.starRating }).map((_, idx) => (
                  <Star key={idx} className="w-3 h-3 fill-amber-400" />
                ))}
              </div>
            </div>

            <Link
              href={detailHref}
              className="block text-lg font-bold text-slate-900 hover:text-blue-600 mt-1"
            >
              {hotel.name}
            </Link>

            <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="font-medium text-blue-700">
                {hotel.locality}, {hotel.destinationCity}
              </span>
              {hotel.nearbyLandmark && (
                <span className="text-slate-400">· {hotel.nearbyLandmark}</span>
              )}
            </p>

            <p className="text-xs text-slate-500 mt-2 line-clamp-2">
              {hotel.shortDescription}
            </p>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-700">
              {hotel.startingRoomCategory} ·{" "}
              <span className="text-slate-500 font-normal">
                {hotel.availableRooms} room(s) left
              </span>
            </p>

            <div className="flex flex-wrap gap-1.5">
              {hotel.amenities.slice(0, 4).map((am) => (
                <span
                  key={am}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600"
                >
                  {am}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
              {hotel.freeCancellation && (
                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Free Cancellation
                </span>
              )}
              {hotel.breakfastIncluded && (
                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                  <Coffee className="w-3.5 h-3.5" />
                  Breakfast Included
                </span>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: Rating & Pricing */}
        <div className="md:col-span-3 md:border-l border-slate-100 md:pl-4 flex flex-col justify-between items-start md:items-end text-left md:text-right">
          <div className="flex items-center gap-2">
            <div>
              <p className="text-xs font-bold text-slate-800">
                {hotel.ratingLabel}
              </p>
              <p className="text-[11px] text-slate-400">
                {hotel.reviewCount} demo reviews
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-sm font-bold">
              {hotel.guestRating.toFixed(1)}
            </span>
          </div>

          <div className="space-y-1 w-full md:w-auto mt-3 md:mt-0">
            {hotel.offerDiscountPercent > 0 && (
              <p className="text-xs text-slate-400 line-through">
                {formatINR(hotel.startingPricePerNight)}
              </p>
            )}
            <p className="text-2xl font-extrabold text-slate-900">
              {formatINR(hotel.discountedPricePerNight)}
            </p>
            <p className="text-[11px] text-slate-500">
              + {formatINR(hotel.taxesAndFeesPerNight)} taxes & fees / night
            </p>
            <p className="text-xs font-semibold text-slate-700">
              Total ({hotel.nights} {hotel.nights === 1 ? "night" : "nights"}):{" "}
              {formatINR(hotel.totalStayPrice)}
            </p>

            <Link
              href={detailHref}
              className="mt-2 inline-flex items-center justify-center w-full md:w-auto px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
            >
              View Details & Select Room
            </Link>
          </div>
        </div>
      </div>

      {/* Mint-green promotional offer strip */}
      {hotel.offerText && (
        <div className="bg-emerald-50 border-t border-emerald-100 px-4 py-2 flex items-center gap-2 text-xs text-emerald-800 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>{hotel.offerText}</span>
        </div>
      )}
    </div>
  );
}
