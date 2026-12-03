"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft } from "lucide-react";
import { RootState } from "@/store/store";
import { setHotelGuestDetails } from "@/store/hotelBookingSlice";
import HotelGuestDetailsForm from "@/features/hotels/HotelGuestDetailsForm";

export default function HotelGuestDetailsPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const draft = useSelector((s: RootState) => s.hotelBooking);
  const user = useSelector((s: RootState) => s.auth.user);

  if (!draft.hotelId || !draft.roomTypeId) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-bold text-slate-900">
          No room selected yet
        </h1>
        <p className="text-sm text-slate-600">
          Please search for a hotel and select a room before entering guest
          details.
        </p>
        <Link
          href="/hotels"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold"
        >
          Browse Hotels
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
      <Link
        href={`/hotels/${draft.hotelId}?checkIn=${draft.checkIn}&checkOut=${draft.checkOut}&rooms=${draft.roomCount}&adults=${draft.adultCount}&children=${draft.childCount}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to {draft.hotelName}
      </Link>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-blue-900 flex flex-wrap justify-between gap-2">
        <span>
          <strong>{draft.hotelName}</strong> · {draft.roomName}
        </span>
        <span>
          {draft.checkIn} → {draft.checkOut} · {draft.roomCount} Room(s) ·{" "}
          {draft.adultCount} Adult(s)
          {draft.childCount > 0 ? `, ${draft.childCount} Child(ren)` : ""}
        </span>
      </div>

      <HotelGuestDetailsForm
        defaultName={draft.contactName || user?.name || ""}
        defaultEmail={draft.contactEmail || user?.email || ""}
        roomCount={draft.roomCount}
        adultCount={draft.adultCount}
        childCount={draft.childCount}
        onSubmit={(payload) => {
          dispatch(setHotelGuestDetails(payload));
          router.push("/hotels/billing");
        }}
      />
    </div>
  );
}
