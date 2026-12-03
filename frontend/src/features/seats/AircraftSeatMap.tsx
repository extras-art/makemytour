"use client";

import React from "react";
import { SeatDto, SeatMapResponseDto } from "@/types";
import AircraftSilhouette from "./AircraftSilhouette";
import Seat from "./Seat";

interface AircraftSeatMapProps {
  seatMap: SeatMapResponseDto;
  selectedSeatIdsByPassenger: (number | null | undefined)[];
  onSeatClick: (seat: SeatDto) => void;
}

const LEFT_LETTERS = new Set(["A", "B", "C"]);

export default function AircraftSeatMap({
  seatMap,
  selectedSeatIdsByPassenger,
  onSeatClick,
}: AircraftSeatMapProps) {
  // Group seats by rowNumber
  const rowsMap = new Map<number, SeatDto[]>();
  for (const s of seatMap.seats) {
    const list = rowsMap.get(s.rowNumber) || [];
    list.push(s);
    rowsMap.set(s.rowNumber, list);
  }
  const sortedRows = Array.from(rowsMap.entries()).sort((a, b) => a[0] - b[0]);

  let prevCabin: string | null = null;

  return (
    <AircraftSilhouette
      aircraftName={seatMap.aircraftName}
      cabinConfig={seatMap.cabinConfig}
    >
      <div className="space-y-1.5">
        {sortedRows.map(([rowNum, rowSeats]) => {
          const leftSeats = rowSeats.filter((s) =>
            LEFT_LETTERS.has(s.seatLetter)
          );
          const rightSeats = rowSeats.filter(
            (s) => !LEFT_LETTERS.has(s.seatLetter)
          );
          const cabin = rowSeats[0]?.cabinClass || "ECONOMY";
          const showCabinHeader = cabin !== prevCabin;
          prevCabin = cabin;
          const isExit = rowSeats.some((s) => s.exitRow);

          return (
            <React.Fragment key={rowNum}>
              {showCabinHeader && (
                <div className="pt-2 pb-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-center text-blue-700 bg-blue-50 rounded-md py-1 mb-1.5">
                    {cabin.replace(/_/g, " ")}
                  </div>
                  <div className="flex items-center justify-between px-1 text-[10px] font-bold text-slate-400">
                    <span className="w-5" />
                    <div className="flex items-center gap-1.5">
                      {leftSeats.map((s) => (
                        <span key={s.seatLetter} className="w-9 sm:w-10 text-center">
                          {s.seatLetter}
                        </span>
                      ))}
                    </div>
                    <span className="w-5 sm:w-7 text-center text-[9px] text-slate-300">
                      AISLE
                    </span>
                    <div className="flex items-center gap-1.5">
                      {rightSeats.map((s) => (
                        <span key={s.seatLetter} className="w-9 sm:w-10 text-center">
                          {s.seatLetter}
                        </span>
                      ))}
                    </div>
                    <span className="w-5" />
                  </div>
                </div>
              )}

              {isExit && (
                <div className="flex items-center justify-between text-[9px] font-bold text-red-600 px-1 pt-1">
                  <span>◀ EXIT</span>
                  <span>EXIT ▶</span>
                </div>
              )}

              <div className="flex items-center justify-between px-1">
                <span className="w-5 text-[11px] font-semibold text-slate-400 text-right pr-1">
                  {rowNum}
                </span>

                <div className="flex items-center gap-1.5">
                  {leftSeats.map((seat) => {
                    const paxIdx = selectedSeatIdsByPassenger.findIndex(
                      (id) => id === seat.id
                    );
                    return (
                      <Seat
                        key={seat.id}
                        seat={seat}
                        isSelectedByMe={paxIdx >= 0}
                        assignedPassengerNumber={paxIdx >= 0 ? paxIdx + 1 : null}
                        onClick={onSeatClick}
                      />
                    );
                  })}
                </div>

                {/* Aisle spacer */}
                <div className="w-5 sm:w-7" />

                <div className="flex items-center gap-1.5">
                  {rightSeats.map((seat) => {
                    const paxIdx = selectedSeatIdsByPassenger.findIndex(
                      (id) => id === seat.id
                    );
                    return (
                      <Seat
                        key={seat.id}
                        seat={seat}
                        isSelectedByMe={paxIdx >= 0}
                        assignedPassengerNumber={paxIdx >= 0 ? paxIdx + 1 : null}
                        onClick={onSeatClick}
                      />
                    );
                  })}
                </div>

                <span className="w-5 text-[11px] font-semibold text-slate-400 text-left pl-1">
                  {rowNum}
                </span>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </AircraftSilhouette>
  );
}
