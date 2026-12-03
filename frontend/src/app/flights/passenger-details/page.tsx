"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, ArrowRight, Users, AlertCircle } from "lucide-react";
import FlightsTabShell from "@/components/layout/FlightsTabShell";
import { RootState } from "@/store/store";
import { setPassengerDetails } from "@/store/bookingSlice";
import { PassengerInput } from "@/types";

export default function PassengerDetailsPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const bookingDraft = useSelector((s: RootState) => s.booking);
  const authUser = useSelector((s: RootState) => s.auth.user);

  const [passengers, setPassengers] = useState<PassengerInput[]>(bookingDraft.passengers);
  const [contactEmail, setContactEmail] = useState(
    bookingDraft.contactEmail || authUser?.email || ""
  );
  const [contactPhone, setContactPhone] = useState(bookingDraft.contactPhone || "");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPassengers(bookingDraft.passengers);
  }, [bookingDraft.passengers]);

  useEffect(() => {
    if (!contactEmail && authUser?.email) {
      setContactEmail(authUser.email);
    }
  }, [authUser, contactEmail]);

  if (!bookingDraft.flightId) {
    return (
      <FlightsTabShell>
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center max-w-lg mx-auto">
          <p className="text-sm font-bold text-slate-900">No flight selected yet</p>
          <p className="text-xs text-slate-500 mt-1">
            Please search for a flight and select one before entering passenger details.
          </p>
          <Link
            href="/flights"
            className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold"
          >
            Search Flights
          </Link>
        </div>
      </FlightsTabShell>
    );
  }

  const updatePassenger = (idx: number, field: keyof PassengerInput, value: string | number) => {
    setPassengers((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, [field]: value } : p))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i];
      if (!p.fullName.trim() || p.fullName.trim().length < 2) {
        setError(`Please enter a valid full name for Passenger ${i + 1}.`);
        return;
      }
      if (!p.age || p.age < 1 || p.age > 120) {
        setError(`Please enter a valid age (1-120) for Passenger ${i + 1}.`);
        return;
      }
    }
    if (!contactEmail.trim() || !contactEmail.includes("@")) {
      setError("Please enter a valid contact email address.");
      return;
    }
    if (!contactPhone.trim() || contactPhone.trim().length < 7) {
      setError("Please enter a valid mobile number.");
      return;
    }

    dispatch(
      setPassengerDetails({
        contactEmail: contactEmail.trim(),
        contactPhone: contactPhone.trim(),
        passengers,
      })
    );
    router.push("/flights/seat-selection");
  };

  return (
    <FlightsTabShell>
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          href={`/flights/details/${bookingDraft.flightId}?cabinClass=${encodeURIComponent(
            bookingDraft.cabinClass
          )}&passengers=${bookingDraft.passengerCount}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Flight Details</span>
        </Link>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6"
        >
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <span className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Users className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Passenger &amp; Contact Details</h2>
              <p className="text-xs text-slate-500">
                Enter details for {bookingDraft.passengerCount}{" "}
                {bookingDraft.passengerCount === 1 ? "traveller" : "travellers"}
              </p>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            {passengers.map((p, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
              >
                <p className="text-xs font-bold text-slate-700">Passenger {idx + 1}</p>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-6">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={p.fullName}
                      onChange={(e) => updatePassenger(idx, "fullName", e.target.value)}
                      placeholder="As on government ID"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Age
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      required
                      value={p.age}
                      onChange={(e) =>
                        updatePassenger(idx, "age", parseInt(e.target.value, 10) || 0)
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Gender
                    </label>
                    <select
                      value={p.gender}
                      onChange={(e) => updatePassenger(idx, "gender", e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-blue-600"
                    >
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Contact Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Email Address (for ticket &amp; invoice)
                </label>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="traveler@example.com"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>Continue to Seat Selection</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </FlightsTabShell>
  );
}
