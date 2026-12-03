"use client";

import React, { useState } from "react";
import { Tag, CheckCircle2, XCircle } from "lucide-react";
import { HotelCouponDto } from "@/types";

interface HotelCouponInputProps {
  coupons: HotelCouponDto[];
  appliedCode: string | null;
  onApply: (code: string | null) => Promise<void>;
}

export default function HotelCouponInput({
  coupons,
  appliedCode,
  onApply,
}: HotelCouponInputProps) {
  const [input, setInput] = useState(appliedCode || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleApply = async (codeToApply: string | null) => {
    setBusy(true);
    setError(null);
    try {
      await onApply(codeToApply);
      if (codeToApply) setInput(codeToApply);
      else setInput("");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Invalid or ineligible coupon.";
      setError(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
          <Tag className="w-4 h-4 text-blue-600" />
          Hotel Coupons & Offers
        </h3>
        {appliedCode && (
          <button
            type="button"
            disabled={busy}
            onClick={() => handleApply(null)}
            className="text-xs font-semibold text-red-600 hover:underline inline-flex items-center gap-1"
          >
            <XCircle className="w-3.5 h-3.5" />
            Remove ({appliedCode})
          </button>
        )}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value.toUpperCase())}
          placeholder="Enter coupon (e.g. HOTELFIRST)"
          className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase"
        />
        <button
          type="button"
          disabled={busy || !input.trim()}
          onClick={() => handleApply(input.trim())}
          className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 disabled:opacity-50"
        >
          Apply
        </button>
      </div>

      {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

      {coupons.length > 0 && (
        <div className="space-y-1.5 pt-1">
          {coupons.map((c) => {
            const isApplied = appliedCode === c.code;
            return (
              <button
                key={c.code}
                type="button"
                disabled={busy}
                onClick={() => handleApply(c.code)}
                className={`w-full text-left p-2.5 rounded-xl border text-xs transition-colors flex items-center justify-between gap-2 ${
                  isApplied
                    ? "border-emerald-400 bg-emerald-50"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div>
                  <span className="font-mono font-bold text-slate-900">
                    {c.code}
                  </span>
                  <p className="text-slate-500 mt-0.5">{c.description}</p>
                </div>
                {isApplied ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <span className="text-blue-600 font-semibold shrink-0">
                    Apply
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
