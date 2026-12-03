"use client";

import React, { useState } from "react";
import { LineChart } from "lucide-react";
import { PriceHistoryResponseDto } from "@/types";

interface Props {
  history: PriceHistoryResponseDto;
  days: number;
  onDaysChange: (days: number) => void;
}

export default function PriceHistoryChart({ history, days, onDaysChange }: Props) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const points = history.points || [];

  const width = 640;
  const height = 220;
  const padLeft = 56;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 34;

  const prices = points.map((p) => Number(p.calculatedFare));
  const rawMin = prices.length ? Math.min(...prices) : Number(history.minPrice || 0);
  const rawMax = prices.length ? Math.max(...prices) : Number(history.maxPrice || 1000);
  const padding = Math.max(200, (rawMax - rawMin) * 0.2);
  const minVal = Math.max(0, Math.floor(rawMin - padding));
  const maxVal = Math.ceil(rawMax + padding);
  const span = Math.max(1, maxVal - minVal);

  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const coords = points.map((p, i) => {
    const x =
      points.length <= 1
        ? padLeft + innerW / 2
        : padLeft + (i / (points.length - 1)) * innerW;
    const y = padTop + innerH - ((Number(p.calculatedFare) - minVal) / span) * innerH;
    return { x, y, point: p };
  });

  const polylinePoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const yTicks = [minVal, Math.round((minVal + maxVal) / 2), maxVal];
  const hovered = hoveredIdx !== null ? coords[hoveredIdx] : null;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <span className="p-2 rounded-lg bg-blue-50 text-blue-600">
            <LineChart className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-base font-bold text-slate-900">Price History</h3>
            <p className="text-xs text-slate-500">
              See how this flight&apos;s price has changed over time.
            </p>
          </div>
        </div>

        <div className="inline-flex bg-slate-100 p-1 rounded-lg self-start sm:self-auto">
          {[7, 14, 30].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onDaysChange(d)}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                days === d
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {d} days
            </button>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
          <p className="text-[11px] text-slate-500 font-medium">Current</p>
          <p className="text-sm font-bold text-blue-600 mt-0.5">
            ₹{Number(history.currentPrice).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
          <p className="text-[11px] text-slate-500 font-medium">Minimum</p>
          <p className="text-sm font-bold text-emerald-700 mt-0.5">
            ₹{Number(history.minPrice).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
          <p className="text-[11px] text-slate-500 font-medium">Maximum</p>
          <p className="text-sm font-bold text-amber-700 mt-0.5">
            ₹{Number(history.maxPrice).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
          <p className="text-[11px] text-slate-500 font-medium">Average</p>
          <p className="text-sm font-bold text-slate-800 mt-0.5">
            ₹{Number(history.averagePrice).toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* 2D SVG Line Graph */}
      {coords.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-500">
          No historical price records available for this window.
        </div>
      ) : (
        <div className="relative">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-56 overflow-visible"
            role="img"
            aria-label="Flight Price History Graph"
          >
            {/* Horizontal grid lines + Y-axis labels */}
            {yTicks.map((tick) => {
              const y = padTop + innerH - ((tick - minVal) / span) * innerH;
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-400 text-[10px]"
                  >
                    ₹{tick.toLocaleString("en-IN")}
                  </text>
                </g>
              );
            })}

            {/* Line */}
            {coords.length > 1 && (
              <polyline
                fill="none"
                stroke="#2563eb"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={polylinePoints}
              />
            )}

            {/* Data points */}
            {coords.map((c, idx) => (
              <g key={`${c.point.date}-${idx}`}>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={hoveredIdx === idx ? 5.5 : 3.5}
                  fill={hoveredIdx === idx ? "#1d4ed8" : "#2563eb"}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
                {(idx === 0 || idx === coords.length - 1 || idx === Math.floor(coords.length / 2)) && (
                  <text
                    x={c.x}
                    y={height - 8}
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px]"
                  >
                    {c.point.date.slice(5)}
                  </text>
                )}
              </g>
            ))}
          </svg>

          {hovered && (
            <div className="mt-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-slate-800">{hovered.point.date}</span>
              <span className="text-slate-600">{hovered.point.reason}</span>
              <span className="font-bold text-blue-600">
                ₹{Number(hovered.point.calculatedFare).toLocaleString("en-IN")}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
