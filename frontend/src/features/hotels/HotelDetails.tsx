"use client";

import React from "react";
import { MapPin, Star, Clock, ShieldCheck, Sparkles } from "lucide-react";
import { HotelDetailsDto, RoomTypeDto } from "@/types";
import HotelImageGallery from "./HotelImageGallery";
import RoomTypeCard from "./RoomTypeCard";
import ReviewSection from "@/features/reviews/ReviewSection";

interface HotelDetailsProps {
  hotel: HotelDetailsDto;
  onSelectRoom: (room: RoomTypeDto) => void;
}

export default function HotelDetails({
  hotel,
  onSelectRoom,
}: HotelDetailsProps) {
  return (
    <div className="space-y-6">
      {/* Header & Gallery */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded bg-blue-50 text-blue-700">
                {hotel.propertyType}
              </span>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: hotel.starRating }).map((_, idx) => (
                  <Star
                    key={idx}
                    className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                  />
                ))}
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {hotel.name}
            </h1>
            <p className="text-sm text-slate-600 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                {hotel.address}
                {hotel.nearbyLandmark ? ` · ${hotel.nearbyLandmark}` : ""}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="text-right">
              <p className="text-sm font-bold text-slate-900">
                {hotel.ratingLabel}
              </p>
              <p className="text-xs text-slate-500">
                {hotel.reviewCount} demo reviews
              </p>
            </div>
            <span className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-lg font-extrabold">
              {hotel.guestRating.toFixed(1)}
            </span>
          </div>
        </div>

        <HotelImageGallery
          images={[hotel.primaryImageUrl, ...(hotel.galleryImages || [])]}
          hotelName={hotel.name}
        />

        {hotel.offerText && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 flex items-center gap-2 text-xs text-emerald-800 font-semibold">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
            {hotel.offerText}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
          <div className="lg:col-span-8 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 mb-1.5">
                About This Property
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {hotel.description}
              </p>
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-900 mb-2">
                Amenities
              </h2>
              <div className="flex flex-wrap gap-2">
                {hotel.amenities.map((am) => (
                  <span
                    key={am}
                    className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium"
                  >
                    {am}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-slate-900">
              Property Policies & Stay
            </h3>
            <div className="flex items-center justify-between text-slate-700">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                Check-in
              </span>
              <span className="font-semibold">{hotel.checkInTime}</span>
            </div>
            <div className="flex items-center justify-between text-slate-700">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                Check-out
              </span>
              <span className="font-semibold">{hotel.checkOutTime}</span>
            </div>
            <div className="pt-2 border-t border-slate-200">
              <p className="font-semibold text-slate-800 flex items-center gap-1.5 mb-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Cancellation Policy
              </p>
              <p className="text-slate-600">{hotel.cancellationPolicy}</p>
            </div>
            <div className="pt-2 border-t border-slate-200 text-slate-600">
              Selected: <strong>{hotel.checkIn}</strong> to{" "}
              <strong>{hotel.checkOut}</strong> ({hotel.nights}N,{" "}
              {hotel.rooms}R, {hotel.adults}A
              {hotel.children > 0 ? `, ${hotel.children}C` : ""})
            </div>
          </div>
        </div>
      </div>

      {/* Room Types */}
      <div className="space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Choose Your Room ({hotel.roomTypes.length} options)
        </h2>
        <div className="space-y-4">
          {hotel.roomTypes.map((rt) => (
            <RoomTypeCard
              key={rt.id}
              room={rt}
              nights={hotel.nights}
              requestedRooms={hotel.rooms}
              adults={hotel.adults}
              childrenCount={hotel.children}
              cancellationPolicy={hotel.cancellationPolicy}
              onSelect={onSelectRoom}
            />
          ))}
        </div>
      </div>

      {/* Traveller Reviews & Ratings */}
      <ReviewSection targetType="HOTEL" targetId={hotel.id} />
    </div>
  );
}
