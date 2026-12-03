"use client";

import React, { useState } from "react";
import { User, Mail, Phone, MessageSquare, ArrowRight } from "lucide-react";
import { HotelGuestInput } from "@/types";

interface HotelGuestDetailsFormProps {
  defaultName: string;
  defaultEmail: string;
  roomCount: number;
  adultCount: number;
  childCount: number;
  onSubmit: (payload: {
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    specialRequests: string;
    guests: HotelGuestInput[];
  }) => void;
}

export default function HotelGuestDetailsForm({
  defaultName,
  defaultEmail,
  roomCount,
  adultCount,
  childCount,
  onSubmit,
}: HotelGuestDetailsFormProps) {
  const [contactName, setContactName] = useState(defaultName);
  const [contactEmail, setContactEmail] = useState(defaultEmail);
  const [contactPhone, setContactPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [guests, setGuests] = useState<HotelGuestInput[]>(() => {
    const list: HotelGuestInput[] = [];
    for (let i = 0; i < adultCount; i++) {
      list.push({
        guestName: i === 0 ? defaultName : "",
        guestType: i === 0 ? "PRIMARY" : "ADULT",
        roomNumber: (i % roomCount) + 1,
      });
    }
    for (let j = 0; j < childCount; j++) {
      list.push({
        guestName: "",
        guestType: "CHILD",
        roomNumber: ((adultCount + j) % roomCount) + 1,
      });
    }
    return list;
  });
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!contactName.trim() || !contactEmail.trim() || !contactPhone.trim()) {
      setError("Primary guest name, email, and mobile number are required.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(contactEmail.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (contactPhone.trim().length < 7) {
      setError("Please enter a valid mobile number.");
      return;
    }
    const invalidGuest = guests.find((g) => !g.guestName.trim());
    if (invalidGuest) {
      setError("Please enter full names for all guests.");
      return;
    }

    onSubmit({
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim(),
      specialRequests: specialRequests.trim(),
      guests: guests.map((g, idx) => ({
        ...g,
        guestName: g.guestName.trim(),
        email: idx === 0 ? contactEmail.trim() : undefined,
        phone: idx === 0 ? contactPhone.trim() : undefined,
      })),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6"
    >
      <div>
        <h2 className="text-lg font-bold text-slate-900">
          Primary Guest & Contact Details
        </h2>
        <p className="text-xs text-slate-500">
          Booking confirmation and hotel invoice will be sent to this contact.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="text-xs font-semibold text-slate-700 flex items-center gap-1 mb-1">
            <User className="w-3.5 h-3.5 text-blue-600" />
            Primary Guest Name *
          </label>
          <input
            type="text"
            required
            value={contactName}
            onChange={(e) => {
              setContactName(e.target.value);
              setGuests((prev) =>
                prev.map((g, idx) =>
                  idx === 0 && !g.guestName ? { ...g, guestName: e.target.value } : g
                )
              );
            }}
            placeholder="Full name as on ID"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 flex items-center gap-1 mb-1">
            <Mail className="w-3.5 h-3.5 text-blue-600" />
            Email Address *
          </label>
          <input
            type="email"
            required
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 flex items-center gap-1 mb-1">
            <Phone className="w-3.5 h-3.5 text-blue-600" />
            Mobile Number *
          </label>
          <input
            type="tel"
            required
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="+91 9876543210"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      {/* Occupant Names & Room Allocation */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        <h3 className="text-sm font-bold text-slate-900">
          Guest List & Room Allocation ({guests.length} guests across{" "}
          {roomCount} room(s))
        </h3>
        <div className="space-y-2.5">
          {guests.map((g, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center bg-slate-50 p-3 rounded-xl border border-slate-200"
            >
              <div className="sm:col-span-2 text-xs font-semibold text-slate-600">
                {g.guestType === "PRIMARY"
                  ? "Lead Guest"
                  : g.guestType === "CHILD"
                  ? "Child"
                  : "Adult"}{" "}
                #{idx + 1}
              </div>
              <div className="sm:col-span-7">
                <input
                  type="text"
                  required
                  value={g.guestName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setGuests((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, guestName: val } : item
                      )
                    );
                  }}
                  placeholder="Guest full name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm bg-white"
                />
              </div>
              <div className="sm:col-span-3">
                <select
                  value={g.roomNumber}
                  onChange={(e) => {
                    const rm = Number(e.target.value);
                    setGuests((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, roomNumber: rm } : item
                      )
                    );
                  }}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                >
                  {Array.from({ length: roomCount }).map((_, rIdx) => (
                    <option key={rIdx + 1} value={rIdx + 1}>
                      Room {rIdx + 1}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 flex items-center gap-1 mb-1">
          <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
          Special Requests (Optional)
        </label>
        <textarea
          rows={2}
          maxLength={500}
          value={specialRequests}
          onChange={(e) => setSpecialRequests(e.target.value)}
          placeholder="Early check-in, high floor, airport pickup, etc."
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold"
        >
          Proceed to Billing
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}
