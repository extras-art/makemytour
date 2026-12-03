"use client";

import React from "react";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  CreditCard,
  Calendar,
} from "lucide-react";
import { RefundDto, RefundStatus } from "@/types";

interface RefundStatusTrackerProps {
  refund: RefundDto;
  compact?: boolean;
}

const STATUS_CONFIG: Record<
  RefundStatus,
  { label: string; badgeClass: string; icon: React.ReactNode }
> = {
  PENDING: {
    label: "Pending",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  PROCESSING: {
    label: "Processing",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />,
  },
  PROCESSED: {
    label: "Processed",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  COMPLETED: {
    label: "Completed",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  FAILED: {
    label: "Failed",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    icon: <AlertCircle className="w-3.5 h-3.5" />,
  },
};

const STEPS: { key: RefundStatus; label: string }[] = [
  { key: "PENDING", label: "Initiated" },
  { key: "PROCESSING", label: "Processing" },
  { key: "PROCESSED", label: "Processed" },
  { key: "COMPLETED", label: "Completed" },
];

function formatDateTime(val: string | null | undefined) {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return val;
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatINR(amount: number) {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function RefundStatusBadge({ status }: { status: RefundStatus }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.PENDING;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.badgeClass}`}
    >
      {cfg.icon}
      {cfg.label}
    </span>
  );
}

export default function RefundStatusTracker({
  refund,
  compact = false,
}: RefundStatusTrackerProps) {
  const stepOrder: Record<RefundStatus, number> = {
    PENDING: 0,
    PROCESSING: 1,
    PROCESSED: 2,
    COMPLETED: 3,
    FAILED: 1,
  };
  const currentIdx = stepOrder[refund.status] ?? 0;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-mono font-semibold text-slate-500">
              {refund.refundReference}
            </span>
            <RefundStatusBadge status={refund.status} />
            <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
              {refund.cancellationScope}
            </span>
          </div>
          <p className="text-sm font-semibold text-slate-900 mt-1">
            {refund.flightNumber} · {refund.origin} → {refund.destination}
          </p>
          <p className="text-xs text-slate-500">
            Booking {refund.bookingReference} · Reason:{" "}
            {refund.cancellationReason.replace(/_/g, " ")}
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs text-slate-500">Refund Amount</p>
          <p className="text-xl font-bold text-slate-900">
            {formatINR(refund.amount)}
          </p>
        </div>
      </div>

      {/* Stepper */}
      <div className="pt-2">
        <div className="grid grid-cols-4 gap-2">
          {STEPS.map((step, idx) => {
            const isFailed = refund.status === "FAILED" && idx >= 1;
            const isDone =
              refund.status === "COMPLETED" ||
              (refund.status !== "FAILED" && idx <= currentIdx) ||
              (refund.status === "FAILED" && idx === 0);
            const isCurrent =
              refund.status !== "FAILED" && idx === currentIdx;

            return (
              <div key={step.key} className="flex flex-col items-center text-center">
                <div className="w-full flex items-center">
                  <div
                    className={`h-1 flex-1 rounded-l ${
                      idx === 0
                        ? "bg-transparent"
                        : isDone
                        ? "bg-emerald-500"
                        : isFailed && idx === 1
                        ? "bg-red-400"
                        : "bg-slate-200"
                    }`}
                  />
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border ${
                      isFailed && idx === 1
                        ? "bg-red-100 border-red-500 text-red-700"
                        : isDone
                        ? "bg-emerald-500 border-emerald-500 text-white"
                        : isCurrent
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "bg-white border-slate-300 text-slate-400"
                    }`}
                  >
                    {isFailed && idx === 1 ? "!" : isDone ? "✓" : idx + 1}
                  </div>
                  <div
                    className={`h-1 flex-1 rounded-r ${
                      idx === STEPS.length - 1
                        ? "bg-transparent"
                        : refund.status !== "FAILED" && idx < currentIdx
                        ? "bg-emerald-500"
                        : "bg-slate-200"
                    }`}
                  />
                </div>
                <span
                  className={`text-[11px] mt-1.5 font-medium ${
                    isFailed && idx === 1
                      ? "text-red-600"
                      : isDone
                      ? "text-slate-800"
                      : "text-slate-400"
                  }`}
                >
                  {isFailed && idx === 1 ? "Failed" : step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {refund.status === "FAILED" && refund.failureReason && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs text-red-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Refund Processing Failed: </span>
            {refund.failureReason}
          </div>
        </div>
      )}

      {!compact && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <CreditCard className="w-3.5 h-3.5 text-slate-400" />
            <span>
              Original Payment: {refund.paymentMethod || "Card"} (
              {refund.originalPaymentReference || "N/A"})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>Initiated: {formatDateTime(refund.initiatedAt)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>
              {refund.status === "COMPLETED"
                ? `Completed: ${formatDateTime(refund.completedAt)}`
                : "Expected in 5–7 business days"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
