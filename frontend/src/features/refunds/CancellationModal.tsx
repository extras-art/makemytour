"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  BookingResponseDto,
  CancellationPreviewDto,
  CancellationResponseDto,
} from "@/types";
import {
  CANCELLATION_REASONS,
  cancelBooking,
  previewCancellation,
} from "@/services/refundService";
import RefundStatusTracker from "./RefundStatusTracker";

interface CancellationModalProps {
  booking: BookingResponseDto;
  onClose: () => void;
  onCancelled: (result: CancellationResponseDto) => void;
}

function formatINR(amount: number) {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function CancellationModal({
  booking,
  onClose,
  onCancelled,
}: CancellationModalProps) {
  const activePassengers = (booking.passengers || []).filter(
    (p) => (p.passengerStatus || "ACTIVE") === "ACTIVE" && p.id != null
  );

  const [selectedPassengerIds, setSelectedPassengerIds] = useState<number[]>(() =>
    activePassengers.map((p) => p.id as number)
  );
  const [reason, setReason] = useState<string>(CANCELLATION_REASONS[0].value);
  const [comments, setComments] = useState<string>("");
  const [preview, setPreview] = useState<CancellationPreviewDto | null>(null);
  const [loadingPreview, setLoadingPreview] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [confirmStep, setConfirmStep] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CancellationResponseDto | null>(null);

  useEffect(() => {
    let active = true;
    async function loadPreview() {
      if (activePassengers.length > 0 && selectedPassengerIds.length === 0) {
        setPreview(null);
        setLoadingPreview(false);
        return;
      }
      setLoadingPreview(true);
      setError(null);
      try {
        const data = await previewCancellation(
          booking.id,
          selectedPassengerIds.length > 0 ? selectedPassengerIds : undefined
        );
        if (active) setPreview(data);
      } catch (err: unknown) {
        if (active) {
          const msg =
            (err as { response?: { data?: { message?: string } } })?.response
              ?.data?.message || "Failed to load cancellation preview.";
          setError(msg);
        }
      } finally {
        if (active) setLoadingPreview(false);
      }
    }
    loadPreview();
    return () => {
      active = false;
    };
  }, [booking.id, selectedPassengerIds.join(",")]);

  const togglePassenger = (id: number) => {
    setConfirmStep(false);
    setSelectedPassengerIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleConfirmCancel = async () => {
    if (!reason) {
      setError("Please select a cancellation reason.");
      return;
    }
    if (activePassengers.length > 0 && selectedPassengerIds.length === 0) {
      setError("Please select at least one passenger to cancel.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await cancelBooking(booking.id, {
        reason,
        comments: comments.trim() || undefined,
        passengerIds:
          selectedPassengerIds.length > 0 ? selectedPassengerIds : undefined,
      });
      setResult(res);
      onCancelled(res);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to cancel booking.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200">
        {/* Header */}
        <div className="sticky top-0 bg-white z-10 flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {result ? "Cancellation Confirmed" : "Cancel Flight Booking"}
            </h2>
            <p className="text-xs text-slate-500">
              {booking.bookingReference} · {booking.airline} {booking.flightNumber} (
              {booking.originCode} → {booking.destinationCode})
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {result ? (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-semibold text-emerald-900">
                    Booking cancellation submitted successfully
                  </p>
                  <p className="text-emerald-700 mt-0.5">
                    Cancellation Ref:{" "}
                    <span className="font-mono font-semibold">
                      {result.cancellationReference}
                    </span>{" "}
                    · Refund Ref:{" "}
                    <span className="font-mono font-semibold">
                      {result.refund?.refundReference}
                    </span>
                  </p>
                </div>
              </div>

              {result.refund && <RefundStatusTracker refund={result.refund} />}

              <div className="flex justify-end pt-2">
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Passenger selection */}
              {activePassengers.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-blue-600" />
                      Select Passengers to Cancel
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedPassengerIds(
                          activePassengers.map((p) => p.id as number)
                        )
                      }
                      className="text-xs font-medium text-blue-600 hover:underline"
                    >
                      Select All ({activePassengers.length})
                    </button>
                  </div>
                  <div className="space-y-2">
                    {activePassengers.map((p) => {
                      const pid = p.id as number;
                      const checked = selectedPassengerIds.includes(pid);
                      return (
                        <label
                          key={pid}
                          className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-colors ${
                            checked
                              ? "border-blue-500 bg-blue-50/50"
                              : "border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => togglePassenger(pid)}
                              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                            />
                            <div>
                              <p className="text-sm font-medium text-slate-900">
                                {p.fullName}
                              </p>
                              <p className="text-xs text-slate-500">
                                Age {p.age} · {p.gender}
                              </p>
                            </div>
                          </div>
                          {p.allocatedFare != null && (
                            <span className="text-sm font-semibold text-slate-700">
                              {formatINR(p.allocatedFare)}
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Reason & Comments */}
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Cancellation Reason <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {CANCELLATION_REASONS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Additional Comments (Optional)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Share any context for this cancellation..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Refund Preview */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    Refund Calculation Preview
                  </span>
                  {preview && (
                    <span className="text-xs px-2 py-0.5 rounded bg-blue-100 text-blue-700 font-semibold">
                      {preview.policyName} (v{preview.policyVersion})
                    </span>
                  )}
                </div>

                {loadingPreview ? (
                  <div className="flex items-center gap-2 text-sm text-slate-500 py-3">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Calculating eligible refund...
                  </div>
                ) : preview ? (
                  preview.eligible ? (
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between text-slate-600">
                        <span>Total Booking Paid</span>
                        <span>{formatINR(preview.originalPaidAmount)}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>
                          Selected Fare ({preview.cancellationScope})
                        </span>
                        <span>{formatINR(preview.eligiblePaidAmount)}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Policy Refund Rate</span>
                        <span className="font-medium text-blue-700">
                          {preview.refundPercentage}%
                        </span>
                      </div>
                      <div className="flex justify-between text-red-600">
                        <span>Cancellation Fee / Deduction</span>
                        <span>-{formatINR(preview.cancellationDeduction)}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-slate-200 text-base font-bold text-slate-900">
                        <span>Estimated Refund</span>
                        <span className="text-emerald-700">
                          {formatINR(preview.calculatedRefundAmount)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 pt-1">
                        {preview.eligibilityExplanation} · Expected in 5–7
                        business days to original payment method.
                      </p>
                    </div>
                  ) : (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs text-red-700 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        {preview.ineligibilityReason ||
                          "This booking is not eligible for cancellation."}
                      </span>
                    </div>
                  )
                ) : (
                  <p className="text-xs text-slate-500">
                    Select at least one passenger to preview refund.
                  </p>
                )}
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {confirmStep && preview?.eligible && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>
                    This action cannot be undone. Selected passenger tickets
                    will be cancelled immediately and a refund of{" "}
                    <strong>{formatINR(preview.calculatedRefundAmount)}</strong>{" "}
                    will be initiated.
                  </span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Keep Booking
                </button>

                {!confirmStep ? (
                  <button
                    type="button"
                    disabled={
                      loadingPreview ||
                      !preview?.eligible ||
                      (activePassengers.length > 0 &&
                        selectedPassengerIds.length === 0)
                    }
                    onClick={() => setConfirmStep(true)}
                    className="px-5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Review & Cancel
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleConfirmCancel}
                    className="px-5 py-2.5 rounded-xl bg-red-700 text-white text-sm font-semibold hover:bg-red-800 disabled:opacity-50 flex items-center gap-2"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    Confirm Cancellation
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
