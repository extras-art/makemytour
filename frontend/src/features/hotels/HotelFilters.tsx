"use client";

import React from "react";
import { Filter, RotateCcw } from "lucide-react";

export interface HotelFilterState {
  maxPrice: number | "";
  propertyType: string;
  starRating: number | "";
  minRating: number | "";
  freeCancellation: boolean;
  breakfastIncluded: boolean;
  amenities: string[];
}

interface HotelFiltersProps {
  filters: HotelFilterState;
  onChange: (next: HotelFilterState) => void;
  onReset: () => void;
}

const PROPERTY_TYPES = [
  "Luxury Resort",
  "Premium Hotel",
  "Boutique Hotel",
  "Beach Resort",
  "Budget Hotel",
  "Villa & Serviced Apartment",
];

const AMENITY_OPTIONS = [
  "Free WiFi",
  "Swimming Pool",
  "Breakfast Included",
  "Spa",
  "Gym",
  "Beach Access",
  "Free Parking",
];

export default function HotelFilters({
  filters,
  onChange,
  onReset,
}: HotelFiltersProps) {
  const toggleAmenity = (am: string) => {
    const exists = filters.amenities.includes(am);
    onChange({
      ...filters,
      amenities: exists
        ? filters.amenities.filter((a) => a !== am)
        : [...filters.amenities, am],
    });
  };

  return (
    <aside className="bg-white border border-slate-200 rounded-2xl p-4 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <span className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
          <Filter className="w-4 h-4 text-blue-600" />
          Filters
        </span>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
        >
          <RotateCcw className="w-3 h-3" />
          Clear All
        </button>
      </div>

      {/* Max Price */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-2">
          Max Price Per Night (₹)
        </label>
        <select
          value={filters.maxPrice}
          onChange={(e) =>
            onChange({
              ...filters,
              maxPrice: e.target.value ? Number(e.target.value) : "",
            })
          }
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-800"
        >
          <option value="">Any Budget</option>
          <option value="4000">Up to ₹4,000</option>
          <option value="6000">Up to ₹6,000</option>
          <option value="9000">Up to ₹9,000</option>
          <option value="12000">Up to ₹12,000</option>
        </select>
      </div>

      {/* Quick Perks */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-slate-700">Popular Filters</p>
        <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.freeCancellation}
            onChange={(e) =>
              onChange({ ...filters, freeCancellation: e.target.checked })
            }
            className="rounded text-blue-600"
          />
          Free Cancellation
        </label>
        <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.breakfastIncluded}
            onChange={(e) =>
              onChange({ ...filters, breakfastIncluded: e.target.checked })
            }
            className="rounded text-blue-600"
          />
          Breakfast Included
        </label>
      </div>

      {/* Property Type */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-2">
          Property Category
        </label>
        <select
          value={filters.propertyType}
          onChange={(e) =>
            onChange({ ...filters, propertyType: e.target.value })
          }
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-800"
        >
          <option value="">All Categories</option>
          {PROPERTY_TYPES.map((pt) => (
            <option key={pt} value={pt}>
              {pt}
            </option>
          ))}
        </select>
      </div>

      {/* Star Rating & Guest Rating */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Star Category
          </label>
          <select
            value={filters.starRating}
            onChange={(e) =>
              onChange({
                ...filters,
                starRating: e.target.value ? Number(e.target.value) : "",
              })
            }
            className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs text-slate-800"
          >
            <option value="">Any</option>
            <option value="5">5 Star</option>
            <option value="4">4 Star</option>
            <option value="3">3 Star</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Guest Rating
          </label>
          <select
            value={filters.minRating}
            onChange={(e) =>
              onChange({
                ...filters,
                minRating: e.target.value ? Number(e.target.value) : "",
              })
            }
            className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs text-slate-800"
          >
            <option value="">Any</option>
            <option value="4.5">4.5+</option>
            <option value="4.2">4.2+</option>
            <option value="4.0">4.0+</option>
          </select>
        </div>
      </div>

      {/* Amenities */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-slate-700">Amenities</p>
        {AMENITY_OPTIONS.map((am) => (
          <label
            key={am}
            className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={filters.amenities.includes(am)}
              onChange={() => toggleAmenity(am)}
              className="rounded text-blue-600"
            />
            {am}
          </label>
        ))}
      </div>
    </aside>
  );
}
