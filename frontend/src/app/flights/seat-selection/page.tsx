"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, AlertCircle, Loader2, RefreshCw } from "lucide-react";
import FlightsTabShell from "@/components/layout/FlightsTabShell";
import { RootState } from "@/store/store";
import {
  assignPassengerSeat,
  clearAllPassengerSeats,
} from "@/store/bookingSlice";
import {
  fetchFlightSeatMap,
  holdFlightSeat,
  releaseFlightSeat,
  saveSeatPreference,
  validateFlightSeats,
} from "@/services/seatService";
import { SeatDto, SeatMapResponseDto } from "@/types";
import AircraftSeatMap from "@/features/seats/AircraftSeatMap";
import SeatLegend from "@/features/seats/SeatLegend";
import PassengerSeatAssignment from "@/features/seats/PassengerSeatAssignment";
import SelectedSeatSummary from "@/features/seats/SelectedSeatSummary";
import SeatPreferenceSelector from "@/features/seats/SeatPreferenceSelector";

export default function SeatSelectionPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const draft = useSelector((s: RootState) => s.booking);
  const { user, token } = useSelector((s: RootState) => s.auth);
  const isAuthenticated = Boolean(user && token);

  const [seatMap, setSeatMap] = useState<SeatMapResponseDto | null>(null);
  const [activePassengerIdx, setActivePassengerIdx] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [validating, setValidating] = useState<boolean>(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadSeatMap = useCallback(
    async (silent = false) => {
      if (!draft.flightId) {
        setLoading(false);
        return;
      }
      if (!silent) setLoading(true);
      try {
        const data = await fetchFlightSeatMap(draft.flightId);
        setSeatMap(data);

        // If any passenger's previously selected seat became unavailable, remove it & notify
        const seatById = new Map(data.seats.map((s) => [s.id, s]));
        let removedAny = false;
        draft.passengers.forEach((p, idx) => {
          if (p.seatId) {
            const latest = seatById.get(p.seatId);
            if (!latest || latest.status !== "AVAILABLE") {
              removedAny = true;
              dispatch(
                assignPassengerSeat({
                  passengerIndex: idx,
                  seatId: null,
                  seatNumber: null,
                  seatCategory: null,
                  seatCharge: 0,
                })
              );
            }
          }
        });
        if (removedAny) {
          setNotice(
            "One or more of your selected seats became unavailable and was removed. Please select another seat."
          );
        }
      } catch {
        if (!silent) setError("Unable to load aircraft seat map.");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [draft.flightId, draft.passengers, dispatch]
  );

  useEffect(() => {
    loadSeatMap(false);
  }, [draft.flightId]);

  // Periodic live availability refresh every 8 seconds while page is open
  useEffect(() => {
    if (!draft.flightId) return;
    const timer = setInterval(() => {
      loadSeatMap(true);
    }, 8000);
    return () => clearInterval(timer);
  }, [draft.flightId, loadSeatMap]);

  if (!draft.flightId || !draft.contactEmail) {
    return (
      <FlightsTabShell>
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center max-w-lg mx-auto">
          <p className="text-sm font-bold text-slate-900">
            Passenger details required
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Please select a flight and enter passenger details before choosing
            seats.
          </p>
          <Link
            href="/flights/passenger-details"
            className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold"
          >
            Go to Passenger Details
          </Link>
        </div>
      </FlightsTabShell>
    );
  }

  const handleSeatClick = async (seat: SeatDto) => {
    setError(null);
    setNotice(null);

    if (seat.status !== "AVAILABLE") {
      setNotice(
        `Seat ${seat.seatNumber} is ${seat.status.toLowerCase()} and cannot be selected.`
      );
      return;
    }

    const existingOwnerIdx = draft.passengers.findIndex(
      (p) => p.seatId === seat.id
    );

    // Deselect if clicking the same seat already assigned to the active passenger
    if (existingOwnerIdx === activePassengerIdx) {
      try {
        await releaseFlightSeat(draft.flightId!, seat.id);
      } catch {
        // ignore release errors
      }
      dispatch(
        assignPassengerSeat({
          passengerIndex: activePassengerIdx,
          seatId: null,
          seatNumber: null,
          seatCategory: null,
          seatCharge: 0,
        })
      );
      return;
    }

    // Prevent assigning same seat to two passengers in same booking
    if (existingOwnerIdx >= 0) {
      setNotice(
        `Seat ${seat.seatNumber} is already assigned to Passenger ${
          existingOwnerIdx + 1
        }.`
      );
      return;
    }

    const currentSeatId = draft.passengers[activePassengerIdx]?.seatId;

    try {
      await holdFlightSeat(draft.flightId!, seat.id);
      if (currentSeatId) {
        releaseFlightSeat(draft.flightId!, currentSeatId).catch(() => {});
      }
      dispatch(
        assignPassengerSeat({
          passengerIndex: activePassengerIdx,
          seatId: seat.id,
          seatNumber: seat.seatNumber,
          seatCategory: seat.seatCategory,
          seatCharge: Number(seat.price),
        })
      );

      // Auto-advance to next unassigned passenger
      const nextUnassigned = draft.passengers.findIndex(
        (p, idx) => idx !== activePassengerIdx && !p.seatId
      );
      if (nextUnassigned >= 0) {
        setActivePassengerIdx(nextUnassigned);
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || `Seat ${seat.seatNumber} could not be selected.`;
      setNotice(msg);
      loadSeatMap(true);
    }
  };

  const handleClearPassengerSeat = async (idx: number) => {
    const sid = draft.passengers[idx]?.seatId;
    if (sid && draft.flightId) {
      releaseFlightSeat(draft.flightId, sid).catch(() => {});
    }
    dispatch(
      assignPassengerSeat({
        passengerIndex: idx,
        seatId: null,
        seatNumber: null,
        seatCategory: null,
        seatCharge: 0,
      })
    );
    setActivePassengerIdx(idx);
  };

  const handleContinue = async () => {
    setError(null);
    setNotice(null);
    const seatIds = draft.passengers
      .map((p) => p.seatId)
      .filter((id): id is number => Boolean(id));

    if (seatIds.length === 0) {
      router.push("/flights/billing");
      return;
    }

    setValidating(true);
    try {
      const res = await validateFlightSeats(draft.flightId!, seatIds);
      if (!res.valid) {
        setNotice(res.message);
        await loadSeatMap(true);
        return;
      }
      router.push("/flights/billing");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Seat validation failed.";
      setError(msg);
    } finally {
      setValidating(false);
    }
  };

  const handleSkip = () => {
    draft.passengers.forEach((p) => {
      if (p.seatId && draft.flightId) {
        releaseFlightSeat(draft.flightId, p.seatId).catch(() => {});
      }
    });
    dispatch(clearAllPassengerSeats());
    router.push("/flights/billing");
  };

  return (
    <FlightsTabShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/flights/passenger-details"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Passenger Details
          </Link>

          <button
            type="button"
            onClick={() => loadSeatMap(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh Availability
          </button>
        </div>

        {seatMap && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-extrabold text-slate-900">
                Select Seats · {seatMap.airline} {seatMap.flightNumber} (
                {seatMap.originCode} → {seatMap.destinationCode})
              </h1>
              <p className="text-xs text-slate-500">
                {seatMap.aircraftName} ({seatMap.cabinConfig}) ·{" "}
                {seatMap.availableCount} available · {seatMap.occupiedCount}{" "}
                occupied
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700">
              {draft.passengers.length} Passenger(s)
            </span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {notice && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {notice}
          </div>
        )}

        {loading || !seatMap ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 flex items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
            Loading aircraft seat map...
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT: Legend + Preferences */}
            <div className="lg:col-span-3 space-y-4">
              <SeatLegend />
              <SeatPreferenceSelector
                isAuthenticated={isAuthenticated}
                preference={seatMap.savedPreference || "NONE"}
                onSave={async (pref) => {
                  await saveSeatPreference(pref);
                  await loadSeatMap(true);
                }}
              />
            </div>

            {/* CENTER: Aircraft Silhouette Seat Map */}
            <div className="lg:col-span-5">
              <AircraftSeatMap
                seatMap={seatMap}
                selectedSeatIdsByPassenger={draft.passengers.map((p) => p.seatId)}
                onSeatClick={handleSeatClick}
              />
            </div>

            {/* RIGHT: Passenger Assignment + Summary */}
            <div className="lg:col-span-4 space-y-4">
              <PassengerSeatAssignment
                passengers={draft.passengers}
                activePassengerIndex={activePassengerIdx}
                onSelectPassenger={setActivePassengerIdx}
                onClearSeat={handleClearPassengerSeat}
              />

              <SelectedSeatSummary
                passengers={draft.passengers}
                validating={validating}
                onContinue={handleContinue}
                onSkip={handleSkip}
              />
            </div>
          </div>
        )}
      </div>
    </FlightsTabShell>
  );
}
