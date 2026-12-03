"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { X, Clock, Plane, Hotel } from "lucide-react";

interface ComingSoonModalProps {
  open: boolean;
  serviceName: string;
  message: string;
  icon: React.ComponentType<{ className?: string }>;
  showHotelsLink?: boolean;
  onClose: () => void;
}

export default function ComingSoonModal({
  open,
  serviceName,
  message,
  icon: Icon,
  showHotelsLink = true,
  onClose,
}: ComingSoonModalProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="coming-soon-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-4 pb-8 sm:pb-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold uppercase tracking-wide">
                <Clock className="w-3 h-3" />
                Coming Soon
              </span>
              <h3
                id="coming-soon-title"
                className="text-lg font-extrabold text-slate-900 mt-0.5"
              >
                {serviceName}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Coming Soon dialog"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">{message}</p>

        <div className="pt-2 flex flex-wrap items-center gap-2.5">
          <Link
            href="/"
            onClick={onClose}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
          >
            <Plane className="w-3.5 h-3.5" />
            Back to Flights
          </Link>
          {showHotelsLink && (
            <Link
              href="/hotels"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition-colors"
            >
              <Hotel className="w-3.5 h-3.5 text-blue-600" />
              Explore Hotels
            </Link>
          )}
          <button
            type="button"
            onClick={onClose}
            className="ml-auto px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
