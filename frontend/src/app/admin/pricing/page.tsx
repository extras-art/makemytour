"use client";

import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Shield, RotateCcw, Calendar, Plus, Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import { RootState } from "@/store/store";
import {
  createAdminHoliday,
  deleteAdminHoliday,
  fetchAdminFlightPriceHistory,
  fetchAdminHolidays,
  fetchAdminPricingRules,
  resetAdminPricingRules,
  updateAdminPricingRules,
} from "@/services/pricingService";
import { fetchAllFlights } from "@/services/flightStatusService";
import { FlightStatusDto, HolidayDto, PriceHistoryResponseDto, PricingRuleDto } from "@/types";
import PriceHistoryChart from "@/features/pricing/PriceHistoryChart";

export default function AdminPricingPage() {
  const user = useSelector((s: RootState) => s.auth.user);
  const isAdmin = user?.role === "ROLE_ADMIN";

  const [rules, setRules] = useState<PricingRuleDto | null>(null);
  const [holidays, setHolidays] = useState<HolidayDto[]>([]);
  const [flights, setFlights] = useState<FlightStatusDto[]>([]);
  const [selectedFlightId, setSelectedFlightId] = useState<number | null>(null);
  const [history, setHistory] = useState<PriceHistoryResponseDto | null>(null);
  const [historyDays, setHistoryDays] = useState(30);

  const [newHolidayName, setNewHolidayName] = useState("");
  const [newHolidayStart, setNewHolidayStart] = useState("");
  const [newHolidayEnd, setNewHolidayEnd] = useState("");
  const [newHolidayMult, setNewHolidayMult] = useState("1.20");

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    Promise.all([fetchAdminPricingRules(), fetchAdminHolidays(), fetchAllFlights()])
      .then(([r, h, f]) => {
        setRules(r);
        setHolidays(h);
        setFlights(f);
        if (f.length > 0) setSelectedFlightId(f[0].id);
      })
      .catch(() => {
        setMessage({ text: "Failed to load admin pricing configuration.", type: "error" });
      });
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin || !selectedFlightId) return;
    fetchAdminFlightPriceHistory(selectedFlightId, historyDays)
      .then(setHistory)
      .catch(() => {});
  }, [isAdmin, selectedFlightId, historyDays]);

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto my-12 bg-white rounded-xl border border-slate-200 p-8 text-center shadow-sm">
        <Shield className="w-8 h-8 text-blue-600 mx-auto mb-3" />
        <h1 className="text-lg font-bold text-slate-900">Admin Access Required</h1>
        <p className="text-xs text-slate-500 mt-1">
          Please sign in with the Demo Admin account to manage dynamic pricing rules and holidays.
        </p>
      </div>
    );
  }

  const handleSaveRules = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rules) return;
    setSaving(true);
    setMessage(null);
    try {
      const updated = await updateAdminPricingRules(rules);
      setRules(updated);
      if (selectedFlightId) {
        const h = await fetchAdminFlightPriceHistory(selectedFlightId, historyDays);
        setHistory(h);
      }
      setMessage({ text: "Pricing rules updated and applied across flight inventory.", type: "success" });
    } catch (err: any) {
      setMessage({
        text: err?.response?.data?.message || "Failed to update pricing rules.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const reset = await resetAdminPricingRules();
      setRules(reset);
      if (selectedFlightId) {
        const h = await fetchAdminFlightPriceHistory(selectedFlightId, historyDays);
        setHistory(h);
      }
      setMessage({ text: "Pricing rules reset to default demonstration baseline.", type: "success" });
    } catch {
      setMessage({ text: "Failed to reset pricing rules.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleAddHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHolidayName.trim() || !newHolidayStart || !newHolidayEnd) return;
    try {
      const created = await createAdminHoliday({
        holidayName: newHolidayName.trim(),
        startDate: newHolidayStart,
        endDate: newHolidayEnd,
        multiplier: Number(newHolidayMult) || 1.2,
      });
      setHolidays((prev) => [...prev, created]);
      setNewHolidayName("");
      setNewHolidayStart("");
      setNewHolidayEnd("");
      setMessage({ text: "Holiday period added.", type: "success" });
    } catch (err: any) {
      setMessage({
        text: err?.response?.data?.message || "Failed to add holiday.",
        type: "error",
      });
    }
  };

  const handleDeleteHoliday = async (id: number) => {
    try {
      await deleteAdminHoliday(id);
      setHolidays((prev) => prev.filter((h) => h.id !== id));
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dynamic Pricing Administration</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure demand multipliers, holiday scenarios, seat thresholds, and inspect flight price history.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Demo Pricing</span>
        </button>
      </div>

      {message && (
        <div
          className={`p-3.5 rounded-lg border text-xs flex items-center gap-2 ${
            message.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {rules && (
        <form
          onSubmit={handleSaveRules}
          className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-5"
        >
          <h2 className="text-base font-bold text-slate-900">Configurable Pricing Rules</h2>

          {/* Instant Demo Scenario Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-blue-50/50 border border-blue-100">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-slate-900">Holiday Pricing Scenario (+20%)</p>
                <p className="text-[11px] text-slate-500">
                  Immediately apply holiday multiplier across all flights for demo.
                </p>
              </div>
              <input
                type="checkbox"
                checked={rules.forceHolidayMode}
                onChange={(e) => setRules({ ...rules, forceHolidayMode: e.target.checked })}
                className="w-4 h-4 accent-blue-600"
              />
            </label>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-slate-900">High Demand Scenario (+10%)</p>
                <p className="text-[11px] text-slate-500">
                  Immediately apply peak demand multiplier across all flights.
                </p>
              </div>
              <input
                type="checkbox"
                checked={rules.forceHighDemandMode}
                onChange={(e) => setRules({ ...rules, forceHighDemandMode: e.target.checked })}
                className="w-4 h-4 accent-blue-600"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Holiday Multiplier</label>
              <input
                type="number"
                step="0.05"
                min="1.00"
                max="2.00"
                value={rules.holidayMultiplier}
                onChange={(e) => setRules({ ...rules, holidayMultiplier: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Peak Demand Multiplier</label>
              <input
                type="number"
                step="0.05"
                min="1.00"
                max="2.00"
                value={rules.peakDemandMultiplier}
                onChange={(e) => setRules({ ...rules, peakDemandMultiplier: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Low Seat Multiplier</label>
              <input
                type="number"
                step="0.05"
                min="1.00"
                max="2.00"
                value={rules.lowSeatMultiplier}
                onChange={(e) => setRules({ ...rules, lowSeatMultiplier: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Low Seat Threshold</label>
              <input
                type="number"
                min="1"
                value={rules.lowSeatThreshold}
                onChange={(e) => setRules({ ...rules, lowSeatThreshold: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Min Multiplier Boundary</label>
              <input
                type="number"
                step="0.05"
                min="0.50"
                max="1.00"
                value={rules.minMultiplier}
                onChange={(e) => setRules({ ...rules, minMultiplier: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Max Multiplier Boundary</label>
              <input
                type="number"
                step="0.05"
                min="1.00"
                max="3.00"
                value={rules.maxMultiplier}
                onChange={(e) => setRules({ ...rules, maxMultiplier: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            >
              {saving ? "Saving..." : "Save Pricing Rules"}
            </button>
          </div>
        </form>
      )}

      {/* Holiday Calendar Management */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-blue-600" />
          <h2 className="text-base font-bold text-slate-900">Holiday Calendar</h2>
        </div>

        <form onSubmit={handleAddHoliday} className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs">
          <input
            type="text"
            required
            placeholder="Holiday name"
            value={newHolidayName}
            onChange={(e) => setNewHolidayName(e.target.value)}
            className="sm:col-span-2 h-10 px-3 rounded-lg border border-slate-300"
          />
          <input
            type="date"
            required
            value={newHolidayStart}
            onChange={(e) => setNewHolidayStart(e.target.value)}
            className="h-10 px-3 rounded-lg border border-slate-300"
          />
          <input
            type="date"
            required
            value={newHolidayEnd}
            onChange={(e) => setNewHolidayEnd(e.target.value)}
            className="h-10 px-3 rounded-lg border border-slate-300"
          />
          <button
            type="submit"
            className="h-10 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold inline-flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Holiday</span>
          </button>
        </form>

        <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg text-xs">
          {holidays.map((h) => (
            <div key={h.id} className="px-4 py-2.5 flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-900">{h.holidayName}</p>
                <p className="text-slate-500">
                  {h.startDate} to {h.endDate} • Multiplier: {h.multiplier}x
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteHoliday(h.id)}
                className="text-slate-400 hover:text-red-600 p-1"
                aria-label="Delete holiday"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Inspect Flight Price History */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900">Inspect Flight Price History</h2>
          <select
            value={selectedFlightId ?? ""}
            onChange={(e) => setSelectedFlightId(Number(e.target.value))}
            className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
          >
            {flights.map((f) => (
              <option key={f.id} value={f.id}>
                {f.flightNumber} — {f.originCode} → {f.destinationCode} ({f.airline})
              </option>
            ))}
          </select>
        </div>

        {history && (
          <PriceHistoryChart
            history={history}
            days={historyDays}
            onDaysChange={setHistoryDays}
          />
        )}
      </div>
    </div>
  );
}
