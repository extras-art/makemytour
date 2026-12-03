"use client";

import React, { useState } from "react";
import { CreditCard, Smartphone, Landmark, Loader2, ShieldCheck } from "lucide-react";

interface HotelPaymentFormProps {
  totalAmount: number;
  disabled?: boolean;
  onPay: (payload: {
    paymentMethod: "UPI" | "CARD" | "NET_BANKING";
    outcome: "SUCCESS" | "FAILED" | "CANCELLED";
  }) => Promise<void>;
}

function formatINR(val: number) {
  return `₹${Number(val || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function HotelPaymentForm({
  totalAmount,
  disabled,
  onPay,
}: HotelPaymentFormProps) {
  const [method, setMethod] = useState<"UPI" | "CARD" | "NET_BANKING">("UPI");
  const [outcome, setOutcome] = useState<"SUCCESS" | "FAILED" | "CANCELLED">(
    "SUCCESS"
  );
  const [busy, setBusy] = useState(false);

  const handleSubmit = async () => {
    setBusy(true);
    try {
      await onPay({ paymentMethod: method, outcome });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-slate-900">
          Simulated Hotel Payment
        </h3>
        <span className="text-[11px] px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" />
          Safe Demo Mode
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { key: "UPI", label: "UPI", icon: <Smartphone className="w-4 h-4" /> },
          { key: "CARD", label: "Card", icon: <CreditCard className="w-4 h-4" /> },
          {
            key: "NET_BANKING",
            label: "Net Banking",
            icon: <Landmark className="w-4 h-4" />,
          },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setMethod(item.key as "UPI" | "CARD" | "NET_BANKING")}
            className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-colors ${
              method === item.key
                ? "border-blue-600 bg-blue-50 text-blue-700"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Simulated Payment Outcome
        </label>
        <select
          value={outcome}
          onChange={(e) =>
            setOutcome(e.target.value as "SUCCESS" | "FAILED" | "CANCELLED")
          }
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-800"
        >
          <option value="SUCCESS">SUCCESS — Complete Booking & Deduct Inventory</option>
          <option value="FAILED">FAILED — Simulate Payment Failure</option>
          <option value="CANCELLED">CANCELLED — Simulate User Cancellation</option>
        </select>
      </div>

      <button
        type="button"
        disabled={disabled || busy}
        onClick={handleSubmit}
        className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2"
      >
        {busy && <Loader2 className="w-4 h-4 animate-spin" />}
        Pay {formatINR(totalAmount)}
      </button>
    </div>
  );
}
