"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { fetchHotelDetails } from "@/services/hotelService";
import { setHotelSelection } from "@/store/hotelBookingSlice";
import { HotelDetailsDto, RoomTypeDto } from "@/types";
import HotelDetails from "@/features/hotels/HotelDetails";

function isoPlusDays(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

export default function HotelDetailsPage() {
  const params = useParams<{ hotelId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const dispatch = useDispatch();

  const hotelId = Number(params?.hotelId);
  const checkIn = searchParams?.get("checkIn") || isoPlusDays(1);
  const checkOut = searchParams?.get("checkOut") || isoPlusDays(3);
  const rooms = Math.max(1, Number(searchParams?.get("rooms") || 1));
  const adults = Math.max(1, Number(searchParams?.get("adults") || 2));
  const childrenCount = Math.max(0, Number(searchParams?.get("children") || 0));

  const [hotel, setHotel] = useState<HotelDetailsDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!hotelId || Number.isNaN(hotelId)) {
      setError("Invalid hotel identifier.");
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    fetchHotelDetails(hotelId, {
      checkIn,
      checkOut,
      rooms,
      adults,
      children: childrenCount,
    })
      .then((data) => {
        if (active) setHotel(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.response?.data?.message || "Unable to load hotel details."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [hotelId, checkIn, checkOut, rooms, adults, childrenCount]);

  const handleSelectRoom = (payload: {
    room: RoomTypeDto;
    checkIn: string;
    checkOut: string;
    roomCount: number;
    upgradedFromRoomName: string | null;
    preferenceSnapshot: string | null;
  }) => {
    if (!hotel) return;
    dispatch(
      setHotelSelection({
        hotelId: hotel.id,
        hotelName: hotel.name,
        roomTypeId: payload.room.id,
        roomName: payload.room.roomName,
        roomCategory: payload.room.roomCategory,
        upgradedFromRoomName: payload.upgradedFromRoomName,
        preferenceSnapshot: payload.preferenceSnapshot,
        checkIn: payload.checkIn,
        checkOut: payload.checkOut,
        roomCount: payload.roomCount,
        adultCount: hotel.adults,
        childCount: hotel.children,
      })
    );
    router.push("/hotels/guest-details");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
      <Link
        href="/hotels"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Hotel Search
      </Link>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          Loading property details...
        </div>
      ) : error || !hotel ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          {error || "Hotel not found."}
        </div>
      ) : (
        <HotelDetails hotel={hotel} onSelectRoom={handleSelectRoom} />
      )}
    </div>
  );
}
