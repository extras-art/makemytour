"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Calendar, RefreshCw } from "lucide-react";
import { RootState } from "@/store/store";
import {
  HotelDetailsDto,
  RoomPreferenceDto,
  RoomTypeDto,
} from "@/types";
import {
  checkRoomAvailability,
  fetchHotelRooms,
  fetchRoomPreferences,
} from "@/services/hotelService";
import RoomTypeCard from "./RoomTypeCard";
import RoomPreviewGallery from "./RoomPreviewGallery";
import RoomUpgradeSelector from "./RoomUpgradeSelector";
import RoomPreferenceSelector from "./RoomPreferenceSelector";
import SelectedRoomSummary from "./SelectedRoomSummary";

interface RoomSelectionSectionProps {
  hotel: HotelDetailsDto;
  onContinueToGuestDetails: (payload: {
    room: RoomTypeDto;
    checkIn: string;
    checkOut: string;
    roomCount: number;
    upgradedFromRoomName: string | null;
    preferenceSnapshot: string | null;
  }) => void;
}

export default function RoomSelectionSection({
  hotel,
  onContinueToGuestDetails,
}: RoomSelectionSectionProps) {
  const user = useSelector((s: RootState) => s.auth.user);
  const [checkIn, setCheckIn] = useState(hotel.checkIn);
  const [checkOut, setCheckOut] = useState(hotel.checkOut);
  const [roomCount, setRoomCount] = useState(hotel.rooms);
  const [rooms, setRooms] = useState<RoomTypeDto[]>(hotel.roomTypes);
  const [loadingRooms, setLoadingRooms] = useState(false);

  const [baseRoomId, setBaseRoomId] = useState<number | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [previewRoom, setPreviewRoom] = useState<RoomTypeDto | null>(null);
  const [validating, setValidating] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [preference, setPreference] = useState<RoomPreferenceDto | null>(null);

  useEffect(() => {
    setCheckIn(hotel.checkIn);
    setCheckOut(hotel.checkOut);
    setRoomCount(hotel.rooms);
    setRooms(hotel.roomTypes);
  }, [hotel]);

  useEffect(() => {
    if (!user) {
      setPreference(null);
      return;
    }
    fetchRoomPreferences()
      .then(setPreference)
      .catch(() => setPreference(null));
  }, [user]);

  const nights = useMemo(() => {
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    const diff = Math.round((d2.getTime() - d1.getTime()) / 86400000);
    return Number.isFinite(diff) && diff > 0 ? diff : hotel.nights;
  }, [checkIn, checkOut, hotel.nights]);

  const refreshRooms = async (
    nextIn: string,
    nextOut: string,
    nextCount: number
  ) => {
    if (!nextIn || !nextOut || nextOut <= nextIn) {
      setValidationError("Check-out date must be after check-in date.");
      return;
    }
    setLoadingRooms(true);
    setValidationError(null);
    try {
      const updated = await fetchHotelRooms(hotel.id, {
        checkIn: nextIn,
        checkOut: nextOut,
        rooms: nextCount,
      });
      setRooms(updated);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Unable to refresh room availability.";
      setValidationError(msg);
    } finally {
      setLoadingRooms(false);
    }
  };

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.id === selectedRoomId) || null,
    [rooms, selectedRoomId]
  );

  const baseRoom = useMemo(
    () => rooms.find((r) => r.id === baseRoomId) || selectedRoom,
    [rooms, baseRoomId, selectedRoom]
  );

  const revalidateAndSelect = async (
    targetRoom: RoomTypeDto,
    isUpgradeAction: boolean,
    nextQty = roomCount
  ) => {
    setValidating(true);
    setValidationError(null);
    try {
      const res = await checkRoomAvailability(targetRoom.id, {
        checkIn,
        checkOut,
        rooms: nextQty,
      });
      if (!res.available) {
        setValidationError(res.message);
        return;
      }
      if (!isUpgradeAction) {
        setBaseRoomId(targetRoom.id);
      } else if (!baseRoomId) {
        setBaseRoomId(targetRoom.id);
      }
      setSelectedRoomId(targetRoom.id);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Room availability check failed.";
      setValidationError(msg);
    } finally {
      setValidating(false);
    }
  };

  const handleQuantityChange = async (nextQty: number) => {
    setRoomCount(nextQty);
    await refreshRooms(checkIn, checkOut, nextQty);
    if (selectedRoom) {
      await revalidateAndSelect(selectedRoom, true, nextQty);
    }
  };

  const matchesPreference = (rt: RoomTypeDto) => {
    if (!preference) return false;
    const catMatch =
      preference.preferredCategory !== "NONE" &&
      rt.roomCategory === preference.preferredCategory;
    const bedMatch =
      preference.preferredBedConfig !== "NONE" &&
      rt.bedConfiguration
        .toUpperCase()
        .includes(preference.preferredBedConfig);
    const viewMatch =
      preference.preferredView !== "NONE" &&
      rt.roomView.toUpperCase().includes(preference.preferredView);
    return catMatch || bedMatch || viewMatch;
  };

  const preferenceSnapshot = useMemo(() => {
    if (!preference) return null;
    const parts: string[] = [];
    if (preference.preferredCategory !== "NONE")
      parts.push(`Category:${preference.preferredCategory}`);
    if (preference.preferredBedConfig !== "NONE")
      parts.push(`Bed:${preference.preferredBedConfig}`);
    if (preference.preferredView !== "NONE")
      parts.push(`View:${preference.preferredView}`);
    return parts.length > 0 ? parts.join(", ") : null;
  }, [preference]);

  return (
    <div className="space-y-4">
      {/* Header & Date Revalidation Controls */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Select Your Room ({rooms.length} options)
          </h2>
          <p className="text-xs text-slate-500">
            Compare categories, preview interiors, check real-time availability,
            and optionally upgrade.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
            <Calendar className="w-3.5 h-3.5 text-blue-600" />
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="bg-transparent text-slate-800 font-medium focus:outline-none"
            />
            <span className="text-slate-400">→</span>
            <input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="bg-transparent text-slate-800 font-medium focus:outline-none"
            />
          </div>
          <button
            type="button"
            disabled={loadingRooms}
            onClick={() => refreshRooms(checkIn, checkOut, roomCount)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loadingRooms ? "animate-spin" : ""}`}
            />
            Check Availability
          </button>
        </div>
      </div>

      {/* Optional Saved Room Preferences */}
      <RoomPreferenceSelector
        isAuthenticated={Boolean(user)}
        preference={preference}
        onUpdated={setPreference}
      />

      {/* Room Cards */}
      <div className="space-y-4">
        {rooms.map((rt) => (
          <RoomTypeCard
            key={rt.id}
            room={rt}
            nights={nights}
            requestedRooms={roomCount}
            adults={hotel.adults}
            childrenCount={hotel.children}
            cancellationPolicy={hotel.cancellationPolicy}
            selected={selectedRoomId === rt.id}
            preferenceMatched={matchesPreference(rt)}
            upgradeDiffPerNight={
              baseRoom && rt.effectivePricePerNight > baseRoom.effectivePricePerNight
                ? rt.effectivePricePerNight - baseRoom.effectivePricePerNight
                : null
            }
            onPreview={setPreviewRoom}
            onSelect={(room) => revalidateAndSelect(room, false)}
          />
        ))}
      </div>

      {/* Upgrade Options & Selected Summary */}
      {selectedRoom && baseRoom && (
        <div className="space-y-4 pt-2">
          <RoomUpgradeSelector
            baseRoom={baseRoom}
            currentRoom={selectedRoom}
            allRooms={rooms}
            nights={nights}
            roomCount={roomCount}
            validating={validating}
            onUpgrade={(up) => revalidateAndSelect(up, true)}
            onRevert={() => revalidateAndSelect(baseRoom, true)}
          />

          <SelectedRoomSummary
            room={selectedRoom}
            baseRoom={baseRoom}
            nights={nights}
            roomCount={roomCount}
            adults={hotel.adults}
            childrenCount={hotel.children}
            validating={validating}
            validationError={validationError}
            onQuantityChange={handleQuantityChange}
            onContinue={() =>
              onContinueToGuestDetails({
                room: selectedRoom,
                checkIn,
                checkOut,
                roomCount,
                upgradedFromRoomName:
                  selectedRoom.id !== baseRoom.id ? baseRoom.roomName : null,
                preferenceSnapshot,
              })
            }
          />
        </div>
      )}

      {/* Room Preview Modal */}
      {previewRoom && (
        <RoomPreviewGallery
          room={previewRoom}
          requestedRooms={roomCount}
          nights={nights}
          onClose={() => setPreviewRoom(null)}
          onSelect={(room) => revalidateAndSelect(room, false)}
        />
      )}
    </div>
  );
}
