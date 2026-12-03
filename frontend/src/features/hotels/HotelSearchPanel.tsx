"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Search,
  MapPin,
  Calendar,
  Users,
  AlertCircle,
  Loader2,
  Building2,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  fetchHotelDestinations,
  searchHotels,
} from "@/services/hotelService";
import { HotelSearchResultDto } from "@/types";
import HotelCard from "./HotelCard";
import HotelFilters, { HotelFilterState } from "./HotelFilters";
import HotelSort from "./HotelSort";
import RecommendationSection from "@/features/recommendations/RecommendationSection";

const DEFAULT_FILTERS: HotelFilterState = {
  maxPrice: "",
  propertyType: "",
  starRating: "",
  minRating: "",
  freeCancellation: false,
  breakfastIncluded: false,
  amenities: [],
};

function isoPlusDays(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

export default function HotelSearchPanel() {
  const [destinations, setDestinations] = useState<string[]>([]);
  const [destination, setDestination] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return new URLSearchParams(window.location.search).get("destination") || "";
    }
    return "";
  });
  const [checkIn, setCheckIn] = useState<string>(() => isoPlusDays(1));
  const [checkOut, setCheckOut] = useState<string>(() => isoPlusDays(3));
  const [rooms, setRooms] = useState<number>(1);
  const [adults, setAdults] = useState<number>(2);
  const [childrenCount, setChildrenCount] = useState<number>(0);

  const [filters, setFilters] = useState<HotelFilterState>(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState<string>("recommended");

  const [hasSearched, setHasSearched] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return Boolean(
        new URLSearchParams(window.location.search).get("destination")?.trim()
      );
    }
    return false;
  });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);

  const [results, setResults] = useState<HotelSearchResultDto[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchHotelDestinations().then(setDestinations).catch(() => {});
  }, []);

  const executeSearch = useCallback(
    async (overrideFilters?: HotelFilterState, overrideSort?: string) => {
      setError(null);
      const today = isoPlusDays(0);
      if (!checkIn || checkIn < today) {
        setError("Check-in date cannot be in the past.");
        setLoading(false);
        return;
      }
      if (!checkOut || checkOut <= checkIn) {
        setError("Check-out date must be after check-in date.");
        setLoading(false);
        return;
      }
      if (rooms < 1) {
        setError("At least 1 room is required.");
        setLoading(false);
        return;
      }
      if (adults < 1) {
        setError("At least 1 adult is required.");
        setLoading(false);
        return;
      }

      const f = overrideFilters ?? filters;
      const s = overrideSort ?? sortBy;

      setLoading(true);
      try {
        const data = await searchHotels({
          destination: destination.trim() || undefined,
          checkIn,
          checkOut,
          rooms,
          adults,
          children: childrenCount,
          maxPrice: f.maxPrice !== "" ? Number(f.maxPrice) : undefined,
          propertyType: f.propertyType || undefined,
          starRating: f.starRating !== "" ? Number(f.starRating) : undefined,
          minRating: f.minRating !== "" ? Number(f.minRating) : undefined,
          amenities: f.amenities.length > 0 ? f.amenities : undefined,
          freeCancellation: f.freeCancellation ? true : undefined,
          breakfastIncluded: f.breakfastIncluded ? true : undefined,
          sortBy: s,
        });
        setResults(data);
        setHasSearched(true);
      } catch (err: unknown) {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message || "Failed to search hotels.";
        setError(msg);
      } finally {
        setLoading(false);
      }
    },
    [destination, checkIn, checkOut, rooms, adults, childrenCount, filters, sortBy]
  );

  useEffect(() => {
    if (hasSearched) {
      executeSearch();
    }
  }, [filters, sortBy, hasSearched]);

  const nights =
    checkIn && checkOut && checkOut > checkIn
      ? Math.round(
          (new Date(checkOut).getTime() - new Date(checkIn).getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 rounded-2xl p-5 sm:p-6 shadow-md text-white">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">
              Hotels & Homestays Across India
            </h1>
            <p className="text-xs text-blue-100">
              Instant availability, transparent GST breakdown & demonstration
              properties
            </p>
          </div>
          {nights > 0 && (
            <span className="px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
              {nights} {nights === 1 ? "Night" : "Nights"} · {rooms}{" "}
              {rooms === 1 ? "Room" : "Rooms"} · {adults + childrenCount} Guests
            </span>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            executeSearch();
          }}
          className="bg-white rounded-2xl p-3 text-slate-900 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
        >
          <div className="lg:col-span-3">
            <label className="text-[11px] font-bold uppercase text-slate-500 flex items-center gap-1 mb-1">
              <MapPin className="w-3.5 h-3.5 text-blue-600" />
              Destination
            </label>
            <input
              type="text"
              list="hotel-destinations"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="City, area or hotel (e.g. Goa)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <datalist id="hotel-destinations">
              {destinations.map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
          </div>

          <div className="lg:col-span-2">
            <label className="text-[11px] font-bold uppercase text-slate-500 flex items-center gap-1 mb-1">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              Check-In
            </label>
            <input
              type="date"
              min={isoPlusDays(0)}
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="text-[11px] font-bold uppercase text-slate-500 flex items-center gap-1 mb-1">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              Check-Out
            </label>
            <input
              type="date"
              min={checkIn || isoPlusDays(1)}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium"
            />
          </div>

          <div className="lg:col-span-3 grid grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-500 flex items-center gap-1 mb-1">
                <Users className="w-3 h-3 text-blue-600" />
                Rooms
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={rooms}
                onChange={(e) => setRooms(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-sm font-medium"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-500 mb-1 block">
                Adults
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={adults}
                onChange={(e) => setAdults(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-sm font-medium"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-500 mb-1 block">
                Children
              </label>
              <input
                type="number"
                min={0}
                max={20}
                value={childrenCount}
                onChange={(e) => setChildrenCount(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-sm font-medium"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Search className="w-4 h-4" />
              Search Hotels
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Initial Discovery State vs Search Results */}
      {!hasSearched ? (
        <RecommendationSection sections={["hotels"]} embedded />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 shadow-xs"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
              Filters
            </button>
            <button
              type="button"
              onClick={() => {
                setHasSearched(false);
                setDestination("");
                setFilters(DEFAULT_FILTERS);
                setResults([]);
                setError(null);
              }}
              className="ml-auto text-xs font-semibold text-blue-600 hover:underline"
            >
              Back to Recommended Hotels
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="hidden lg:block lg:col-span-3 lg:sticky lg:top-20">
              <HotelFilters
                filters={filters}
                onChange={setFilters}
                onReset={() => setFilters(DEFAULT_FILTERS)}
              />
            </div>

            <div className="lg:col-span-9 space-y-4">
              <HotelSort
                sortBy={sortBy}
                onChange={setSortBy}
                totalCount={results.length}
              />

              {loading ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                  Searching available properties...
                </div>
              ) : results.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-10 sm:p-12 text-center space-y-3">
                  <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
                  <h2 className="text-lg font-bold text-slate-800">
                    No matching hotels found
                  </h2>
                  <p className="text-sm text-slate-500 max-w-md mx-auto">
                    Try clearing some filters, changing your destination, or
                    adjusting your stay dates and room count.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setFilters(DEFAULT_FILTERS)}
                      className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
                    >
                      Clear Filters
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setHasSearched(false);
                        setDestination("");
                        setFilters(DEFAULT_FILTERS);
                        setResults([]);
                      }}
                      className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50"
                    >
                      Modify Search
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {results.map((h) => (
                    <HotelCard
                      key={h.id}
                      hotel={h}
                      checkIn={checkIn}
                      checkOut={checkOut}
                      rooms={rooms}
                      adults={adults}
                      childrenCount={childrenCount}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile / Tablet Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-900/50 backdrop-blur-xs flex justify-end"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-80 max-w-[90vw] bg-slate-50 h-full overflow-y-auto p-4 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">
                Filter Hotels
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <HotelFilters
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
            />
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
            >
              Apply Filters ({results.length})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
