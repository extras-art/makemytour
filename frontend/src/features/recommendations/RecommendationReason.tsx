"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Info, X } from "lucide-react";

interface RecommendationReasonProps {
  reason: string;
}

const CLOSE_EVENT = "mmt:close-recommendation-reasons";

export default function RecommendationReason({
  reason,
}: RecommendationReasonProps) {
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(
    null
  );

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    const popoverWidth = 264;
    const estimatedHeight = 128;
    const margin = 12;

    const spaceAbove = rect.top;
    const placeAbove = spaceAbove > estimatedHeight + margin;
    const top = placeAbove
      ? Math.max(margin, rect.top - estimatedHeight - 8)
      : Math.min(window.innerHeight - estimatedHeight - margin, rect.bottom + 8);

    const idealLeft = rect.right - popoverWidth;
    const left = Math.max(
      margin,
      Math.min(idealLeft, window.innerWidth - popoverWidth - margin)
    );

    setCoords({ top, left });
  };

  useEffect(() => {
    const onOtherOpen = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail !== id) setOpen(false);
    };
    window.addEventListener(CLOSE_EVENT, onOtherOpen);
    return () => window.removeEventListener(CLOSE_EVENT, onOtherOpen);
  }, [id]);

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onReposition = () => updatePosition();

    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
    };
  }, [open]);

  const handleToggle = () => {
    if (!open) {
      window.dispatchEvent(new CustomEvent(CLOSE_EVENT, { detail: id }));
      updatePosition();
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  return (
    <div className="inline-block">
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
      >
        <Info className="w-3.5 h-3.5" />
        Why recommended?
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <>
            {/* Mobile compact dialog */}
            <div
              className="sm:hidden fixed inset-0 z-[70] bg-slate-900/45 flex items-end justify-center p-3"
              onClick={() => setOpen(false)}
            >
              <div
                ref={popoverRef}
                role="dialog"
                aria-label="Recommendation explanation"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm bg-slate-900 text-white text-xs rounded-2xl p-4 shadow-2xl border border-slate-700 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-blue-300 text-[11px] uppercase tracking-wide">
                    Why Recommended
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close explanation"
                    className="p-1 rounded-lg text-slate-300 hover:bg-white/10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="leading-relaxed text-slate-100">{reason}</p>
              </div>
            </div>

            {/* Desktop / Tablet viewport-clamped portal popover */}
            {coords && (
              <div
                ref={popoverRef}
                role="dialog"
                aria-label="Recommendation explanation"
                style={{ top: coords.top, left: coords.left }}
                className="hidden sm:block fixed z-[70] w-[264px] bg-slate-900 text-white text-xs rounded-xl p-3.5 shadow-2xl border border-slate-700"
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="font-bold text-blue-300 text-[10px] uppercase tracking-wide">
                    Why Recommended
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close explanation"
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="leading-relaxed text-slate-100">{reason}</p>
              </div>
            )}
          </>,
          document.body
        )}
    </div>
  );
}
