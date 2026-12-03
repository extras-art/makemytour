"use client";

import React from "react";
import { ArrowUpRight, RotateCcw, Sparkles } from "lucide-react";
import { RoomTypeDto } from "@/types";

interface RoomUpgradeSelectorProps {
  baseRoom: RoomTypeDto;
  currentRoom: RoomTypeDto;
  allRooms: RoomTypeDto[];
  nights: number;
  roomCount: number;
  validating?: boolean;
  onUpgrade: (targetRoom: RoomTypeDto) => void;
  onRevert: () => void;
}

function formatINR(val: number) {
  return `₹${Math.round(Number(val || 0)).toLocaleString("en-IN")}`;
}

export default function RoomUpgradeSelector({
  baseRoom,
  currentRoom,
  allRooms,
  nights,
  roomCount,
  validating,
  onUpgrade,
  onRevert,
}: RoomUpgradeSelectorProps) {
  const upgrades = allRooms.filter(
    (r) =>
      r.id !== currentRoom.id &&
      r.effectivePricePerNight > baseRoom.effectivePricePerNight
  );

  const isUpgraded = currentRoom.id !== baseRoom.id;

  if (upgrades.length === 0 && !isUpgraded) return null;

  return (
    <div className="bg-blue-50/60 border border-blue-200 rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Room Upgrade Options
            </h3>
            <p className="text-[11px] text-slate-600">
              {isUpgraded
                ? `Upgraded from ${baseRoom.roomName} to ${currentRoom.roomName}`
                : `Current selection: ${baseRoom.roomName}`}
            </p>
          </div>
        </div>

        {isUpgraded && (
          <button
            type="button"
            disabled={validating}
            onClick={onRevert}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Switch back to {baseRoom.roomName}
          </button>
        )}
      </div>

      {upgrades.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {upgrades.map((up) => {
            const perNightDiff =
              up.effectivePricePerNight - baseRoom.effectivePricePerNight;
            const totalStayDiff =
              up.totalStayPrice - baseRoom.totalStayPrice;

            return (
              <div
                key={up.id}
                className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                      {up.roomCategory}
                    </span>
                    <span className="text-[11px] font-bold text-emerald-700">
                      +{formatINR(perNightDiff)}/night
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-900 mt-1">
                    {up.roomName}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {up.bedConfiguration} · {up.roomSizeSqft} sq ft ·{" "}
                    {up.roomView}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="text-[11px] text-slate-600">
                    <span className="block">
                      +{formatINR(totalStayDiff)} total ({nights}N × {roomCount}R)
                    </span>
                    <span className="font-bold text-slate-900">
                      New total: {formatINR(up.totalStayPrice)}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={!up.bookable || validating}
                    onClick={() => onUpgrade(up)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-[11px] font-bold shrink-0"
                  >
                    {up.bookable ? "Upgrade" : "Sold Out"}
                    {up.bookable && <ArrowUpRight className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
