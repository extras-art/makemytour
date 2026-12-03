"use client";

import React, { useState, useEffect } from "react";
import { Lock, Clock, Unlock, AlertTriangle } from "lucide-react";
import {
  fetchActiveFlightFreeze,
  freezeFlightPrice,
  releaseFlightFreeze,
} from "@/services/pricingService";
import { PriceFreezeDto } from "@/types";
import { formatTime } from "@/lib/formatters";

interface Props {
  flightId: number;
  cabinClass: string;
  currentFare: number;
  availableSeats: number;
  onLockChanged: (freeze: PriceFreezeDto | null) => void;
}

export default function PriceFreezeWidget({
  flightId,
  cabinClass,
  currentFare,
  availableSeats,
  onLockChanged,
}: Props) {
  const [freeze, setFreeze] = useState<PriceFreezeDto | null>(null);
  const [remainingSec, setRemainingSec] = useState<number>(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expiredNotice, setExpiredNotice] = useState(false);

  const computeRemaining = (expiresAtIso: string): number => {
    const diff = Math.floor((new Date(expiresAtIso).getTime() - Date.now()) / 1000);
    return Math.max(0, diff);
  };

  // Load existing active lock from server on mount / refresh
  useEffect(() => {
    let active = true;
    fetchActiveFlightFreeze(flightId, cabinClass)
      .then((res) => {
        if (!active) return;
        setFreeze(res);
        if (res && res.active) {
          setRemainingSec(res.remainingSeconds ?? computeRemaining(res.expiresAt));
          onLockChanged(res);
        } else {
          setRemainingSec(0);
          onLockChanged(null);
        }
      })
      .catch(() => {
        if (active) onLockChanged(null);
      });
    return () => {
      active = false;
    };
  }, [flightId, cabinClass, onLockChanged]);

  // Live countdown timer
  useEffect(() => {
    if (!freeze || !freeze.active) return;
    const timer = setInterval(() => {
      const rem = computeRemaining(freeze.expiresAt);
      setRemainingSec(rem);
      if (rem <= 0) {
        clearInterval(timer);
        setFreeze(null);
        setExpiredNotice(true);
        onLockChanged(null);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [freeze, onLockChanged]);

  const handleFreeze = async () => {
    setError(null);
    setExpiredNotice(false);
    setBusy(true);
    try {
      const res = await freezeFlightPrice(flightId, cabinClass);
      setFreeze(res);
      setRemainingSec(res.remainingSeconds ?? computeRemaining(res.expiresAt));
      onLockChanged(res);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to freeze price right now.");
    } finally {
      setBusy(false);
    }
  };

  const handleRelease = async () => {
    if (!freeze) return;
    setBusy(true);
    try {
      await releaseFlightFreeze(freeze.lockCode);
      setFreeze(null);
      setRemainingSec(0);
      onLockChanged(null);
    } catch {
      // ignore
    } finally {
      setBusy(false);
    }
  };

  const mm = String(Math.floor(remainingSec / 60)).padStart(2, "0");
  const ss = String(remainingSec % 60).padStart(2, "0");

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      <div className="flex items-start gap-3">
        <span className="p-2 rounded-lg bg-blue-50 text-blue-600 shrink-0">
          <Lock className="w-4 h-4" />
        </span>
        <div className="flex-1">
          <h3 className="text-base font-bold text-slate-900">Freeze this price</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Lock your current fare before it changes (valid for 15 minutes).
          </p>
        </div>
      </div>

      {expiredNotice && (
        <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Your previous price lock expired. Latest fare has been retrieved.</span>
        </div>
      )}

      {error && (
        <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {error}
        </div>
      )}

      {freeze && freeze.active && remainingSec > 0 ? (
        <div className="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-wide">
              Price Locked
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald-900">
              <Clock className="w-4 h-4" />
              {mm}:{ss}
            </span>
          </div>

          <div className="flex items-baseline justify-between text-xs text-emerald-800">
            <span>Locked Fare:</span>
            <span className="text-base font-extrabold">
              ₹{Number(freeze.lockedUnitFare).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </span>
          </div>

          <div className="flex items-center justify-between text-[11px] text-emerald-700">
            <span>Expires at {formatTime(freeze.expiresAt)}</span>
            <button
              type="button"
              disabled={busy}
              onClick={handleRelease}
              className="inline-flex items-center gap-1 font-semibold hover:underline"
            >
              <Unlock className="w-3 h-3" />
              Release Lock
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div>
            <p className="text-xs text-slate-500">Current Fare</p>
            <p className="text-lg font-extrabold text-slate-900">
              ₹{Number(currentFare).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </p>
          </div>
          <button
            type="button"
            disabled={busy || availableSeats <= 0}
            onClick={handleFreeze}
            className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors disabled:opacity-50"
          >
            {busy ? "Locking..." : "Freeze Price"}
          </button>
        </div>
      )}
    </div>
  );
}
