"use client";

import React, { useState } from "react";
import {
  Wifi,
  Wind,
  Tv,
  Bath,
  Sun,
  Waves,
  Coffee,
  Wine,
  Bell,
  Briefcase,
  DoorClosed,
  Building2,
  Mountain,
  Trees,
  Check,
} from "lucide-react";

interface RoomAmenitiesProps {
  amenities: string[];
  initialLimit?: number;
}

function amenityIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("wi-fi") || lower.includes("wifi")) return Wifi;
  if (lower.includes("air") || lower.includes("ac")) return Wind;
  if (lower.includes("tv") || lower.includes("television")) return Tv;
  if (lower.includes("bath")) return Bath;
  if (lower.includes("balcony")) return Sun;
  if (lower.includes("pool") || lower.includes("sea")) return Waves;
  if (lower.includes("breakfast")) return Coffee;
  if (lower.includes("mini bar")) return Wine;
  if (lower.includes("room service")) return Bell;
  if (lower.includes("desk")) return Briefcase;
  if (lower.includes("wardrobe")) return DoorClosed;
  if (lower.includes("mountain")) return Mountain;
  if (lower.includes("garden")) return Trees;
  if (lower.includes("city")) return Building2;
  return Check;
}

export default function RoomAmenities({
  amenities,
  initialLimit = 5,
}: RoomAmenitiesProps) {
  const [expanded, setExpanded] = useState(false);

  if (!amenities || amenities.length === 0) return null;

  const visible = expanded ? amenities : amenities.slice(0, initialLimit);
  const remaining = amenities.length - initialLimit;

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap gap-1.5">
        {visible.map((item) => {
          const Icon = amenityIcon(item);
          return (
            <span
              key={item}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-medium"
            >
              <Icon className="w-3 h-3 text-blue-600 shrink-0" />
              {item}
            </span>
          );
        })}
      </div>
      {remaining > 0 && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="text-[11px] font-semibold text-blue-600 hover:underline"
        >
          {expanded ? "Show fewer amenities" : `View all ${amenities.length} amenities (+${remaining})`}
        </button>
      )}
    </div>
  );
}
