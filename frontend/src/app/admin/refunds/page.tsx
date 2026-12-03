"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ShieldAlert,
  RefreshCw,
  Search,
  Eye,
  Play,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Trash2,
  X,
  Loader2,
  FileText,
  Sliders,
} from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import {
  AdminRefundSummaryDto,
  RefundAuditLogDto,
  RefundDto,
  RefundPolicyDto,
  RefundPolicyTierDto,
  RefundStatus,
} from "@/types";
import {
  activateRefundPolicy,
  createRefundPolicy,
  fetchAdminRefundHistory,
  fetchAdminRefundSummary,
  fetchAdminRefunds,
  fetchRefundPolicies,
  processAdminRefund,
  retryAdminRefund,
} from "@/services/refundService";
import RefundStatusTracker, {
  RefundStatusBadge,
} from "@/features/refunds/RefundStatusTracker";

function formatINR(amount: number) {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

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

export default function AdminRefundsPage() {
  const { user, token } = useSelector((s: RootState) => s.auth);
  const isAdmin = Boolean(user && token && user.role === "ROLE_ADMIN");

  const [tab, setTab] = useState<"refunds" | "policies">("refunds");
  const [summary, setSummary] = useState<AdminRefundSummaryDto | null>(null);
  const [refunds, setRefunds] = useState<RefundDto[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // Filters
  const [statusFilter, setStatusFilter] = useState<RefundStatus | "">("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [query, setQuery] = useState("");

  const [loading, setLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Detail Modal
  const [selectedRefund, setSelectedRefund] = useState<RefundDto | null>(null);
  const [auditLogs, setAuditLogs] = useState<RefundAuditLogDto[]>([]);
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [failReasonInput, setFailReasonInput] = useState(
    "Payment gateway timeout during refund settlement"
  );

  // Policies
  const [policies, setPolicies] = useState<RefundPolicyDto[]>([]);
  const [policyName, setPolicyName] = useState("");
  const [activateImmediately, setActivateImmediately] = useState(true);
  const [tiers, setTiers] = useState<RefundPolicyTierDto[]>([
    {
      minBookingAgeHours: 0,
      maxBookingAgeHours: 24,
      refundPercentage: 50,
      fixedDeduction: 0,
    },
    {
      minBookingAgeHours: 24,
      maxBookingAgeHours: null,
      refundPercentage: 25,
      fixedDeduction: 0,
    },
  ]);
  const [savingPolicy, setSavingPolicy] = useState(false);

  const loadRefundsAndSummary = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const [sumData, pageData] = await Promise.all([
        fetchAdminRefundSummary(),
        fetchAdminRefunds({
          status: statusFilter,
          fromDate,
          toDate,
          query: query.trim(),
          page,
          size: 10,
        }),
      ]);
      setSummary(sumData);
      setRefunds(pageData.content);
      setTotalPages(pageData.totalPages);
      setTotalElements(pageData.totalElements);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to load admin refund data.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [isAdmin, statusFilter, fromDate, toDate, query, page]);

  const loadPolicies = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const data = await fetchRefundPolicies();
      setPolicies(data);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to load refund policies.";
      setError(msg);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      loadRefundsAndSummary();
      loadPolicies();
    }
  }, [isAdmin, loadRefundsAndSummary, loadPolicies]);

  const openDetails = async (refund: RefundDto) => {
    setSelectedRefund(refund);
    setLoadingAudit(true);
    try {
      const logs = await fetchAdminRefundHistory(refund.id);
      setAuditLogs(logs);
    } catch {
      setAuditLogs([]);
    } finally {
      setLoadingAudit(false);
    }
  };

  const handleProcess = async (
    refundId: number,
    simulateFailure = false
  ) => {
    setActionLoadingId(refundId);
    setError(null);
    setToast(null);
    try {
      const updated = await processAdminRefund(refundId, {
        simulateFailure,
        failureReason: simulateFailure ? failReasonInput : undefined,
      });
      setToast(
        `Refund ${updated.refundReference} updated to ${updated.status}`
      );
      if (selectedRefund?.id === refundId) {
        setSelectedRefund(updated);
        const logs = await fetchAdminRefundHistory(refundId);
        setAuditLogs(logs);
      }
      await loadRefundsAndSummary();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to process refund.";
      setError(msg);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRetry = async (refundId: number) => {
    setActionLoadingId(refundId);
    setError(null);
    setToast(null);
    try {
      const updated = await retryAdminRefund(refundId, {
        simulateFailure: false,
      });
      setToast(
        `Retry succeeded: ${updated.refundReference} is now ${updated.status}`
      );
      if (selectedRefund?.id === refundId) {
        setSelectedRefund(updated);
        const logs = await fetchAdminRefundHistory(refundId);
        setAuditLogs(logs);
      }
      await loadRefundsAndSummary();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to retry refund.";
      setError(msg);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCreatePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPolicy(true);
    setError(null);
    setToast(null);
    try {
      const created = await createRefundPolicy({
        policyName: policyName.trim(),
        tiers,
        activateImmediately,
      });
      setToast(
        `Created policy "${created.policyName}" (v${created.version})`
      );
      setPolicyName("");
      await loadPolicies();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to create refund policy.";
      setError(msg);
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleActivatePolicy = async (policyId: number) => {
    setError(null);
    setToast(null);
    try {
      const act = await activateRefundPolicy(policyId);
      setToast(`Activated policy "${act.policyName}" (v${act.version})`);
      await loadPolicies();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to activate policy.";
      setError(msg);
    }
  };

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-3">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Admin Access Required
        </h1>
        <p className="text-sm text-slate-600">
          Refund Management is restricted to administrators (ROLE_ADMIN).
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Refund Management Console
          </h1>
          <p className="text-sm text-slate-500">
            Process customer refunds, inspect audit trails, and configure refund
            policy tiers.
          </p>
        </div>
        <button
          onClick={() => {
            loadRefundsAndSummary();
            loadPolicies();
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh Data
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setTab("refunds")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            tab === "refunds"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <FileText className="w-4 h-4" />
          Refund Requests
        </button>
        <button
          onClick={() => setTab("policies")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            tab === "policies"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Sliders className="w-4 h-4" />
          Refund Policy Administration ({policies.length})
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-sm text-red-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {toast && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {toast}
        </div>
      )}

      {tab === "refunds" ? (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              {
                label: "Total Requests",
                value: summary?.totalRequests ?? 0,
                color: "text-slate-900",
              },
              {
                label: "Pending",
                value: summary?.pendingCount ?? 0,
                color: "text-amber-600",
              },
              {
                label: "Processing",
                value: summary?.processingCount ?? 0,
                color: "text-blue-600",
              },
              {
                label: "Completed",
                value: summary?.completedCount ?? 0,
                color: "text-emerald-600",
              },
              {
                label: "Failed",
                value: summary?.failedCount ?? 0,
                color: "text-red-600",
              },
              {
                label: "Total Refunded",
                value: formatINR(summary?.totalRefundAmount ?? 0),
                color: "text-indigo-700",
              },
            ].map((card) => (
              <div
                key={card.label}
                className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs"
              >
                <p className="text-xs text-slate-500 font-medium">
                  {card.label}
                </p>
                <p className={`text-xl font-bold mt-1 ${card.color}`}>
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setPage(0);
                  setQuery(e.target.value);
                }}
                placeholder="Search refund ref, booking ref, email..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setPage(0);
                setStatusFilter(e.target.value as RefundStatus | "");
              }}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">PENDING</option>
              <option value="PROCESSING">PROCESSING</option>
              <option value="PROCESSED">PROCESSED</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="FAILED">FAILED</option>
            </select>

            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setPage(0);
                setFromDate(e.target.value);
              }}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="From date"
            />

            <div className="flex gap-2">
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setPage(0);
                  setToDate(e.target.value);
                }}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="To date"
              />
              <button
                onClick={() => {
                  setStatusFilter("");
                  setFromDate("");
                  setToDate("");
                  setQuery("");
                  setPage(0);
                }}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-3 px-4">Refund Ref</th>
                    <th className="py-3 px-4">Booking / Flight</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Scope & Reason</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-500">
                        <Loader2 className="w-5 h-5 animate-spin inline mr-2" />
                        Loading refunds...
                      </td>
                    </tr>
                  ) : refunds.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-500">
                        No refund requests match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    refunds.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-700">
                          {r.refundReference}
                          <div className="text-[11px] font-sans font-normal text-slate-400">
                            {formatDateTime(r.cancellationDate)}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900">
                            {r.bookingReference}
                          </div>
                          <div className="text-xs text-slate-500">
                            {r.flightNumber} · {r.origin} → {r.destination}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-800">
                            {r.customerName}
                          </div>
                          <div className="text-xs text-slate-500">
                            {r.customerEmail}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                            {r.cancellationScope}
                          </span>
                          <div className="text-xs text-slate-500 mt-1">
                            {r.cancellationReason.replace(/_/g, " ")}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900">
                          {formatINR(r.amount)}
                        </td>
                        <td className="py-3.5 px-4">
                          <RefundStatusBadge status={r.status} />
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => openDetails(r)}
                              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                              title="View details & audit trail"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {(r.status === "PENDING" ||
                              r.status === "PROCESSING" ||
                              r.status === "PROCESSED") && (
                              <button
                                disabled={actionLoadingId === r.id}
                                onClick={() => handleProcess(r.id, false)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50"
                              >
                                <Play className="w-3.5 h-3.5" />
                                Advance
                              </button>
                            )}

                            {r.status === "FAILED" && (
                              <button
                                disabled={actionLoadingId === r.id}
                                onClick={() => handleRetry(r.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 disabled:opacity-50"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Retry
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 text-xs text-slate-600">
              <span>
                Showing page {page + 1} of {Math.max(totalPages, 1)} (
                {totalElements} total)
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-50"
                >
                  Previous
                </button>
                <button
                  disabled={page + 1 >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Refund Policy Administration Tab */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Existing Policies */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Configured Policy Versions
            </h2>
            {policies.map((pol) => (
              <div
                key={pol.id}
                className={`bg-white border rounded-2xl p-5 space-y-3 ${
                  pol.enabled
                    ? "border-emerald-400 ring-1 ring-emerald-200"
                    : "border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900">
                        {pol.policyName}
                      </h3>
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                        v{pol.version}
                      </span>
                      {pol.enabled && (
                        <span className="text-xs px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 font-semibold">
                          ACTIVE
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Effective: {pol.effectiveDate}
                    </p>
                  </div>

                  {!pol.enabled && (
                    <button
                      onClick={() => handleActivatePolicy(pol.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                    >
                      Activate Version
                    </button>
                  )}
                </div>

                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden text-xs">
                  {pol.tiers.map((t, idx) => (
                    <div
                      key={t.id ?? idx}
                      className="flex items-center justify-between px-3.5 py-2 bg-slate-50/50"
                    >
                      <span className="font-medium text-slate-700">
                        {t.maxBookingAgeHours != null
                          ? `${t.minBookingAgeHours}h – ${t.maxBookingAgeHours}h after booking`
                          : `> ${t.minBookingAgeHours}h after booking`}
                      </span>
                      <span className="font-bold text-blue-700">
                        {t.refundPercentage}% refund
                        {t.fixedDeduction > 0
                          ? ` (-${formatINR(t.fixedDeduction)} fee)`
                          : ""}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Create New Policy */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleCreatePolicy}
              className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 sticky top-20"
            >
              <h2 className="text-lg font-bold text-slate-900">
                Create New Policy Version
              </h2>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Policy Name
                </label>
                <input
                  type="text"
                  required
                  value={policyName}
                  onChange={(e) => setPolicyName(e.target.value)}
                  placeholder="e.g., Holiday Flexible Refund Policy"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    Refund Tiers (Non-overlapping Hours)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setTiers((prev) => [
                        ...prev,
                        {
                          minBookingAgeHours: 24,
                          maxBookingAgeHours: null,
                          refundPercentage: 25,
                          fixedDeduction: 0,
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Tier
                  </button>
                </div>

                {tiers.map((tier, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600">
                        Tier {idx + 1}
                      </span>
                      {tiers.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setTiers((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <label className="text-slate-500 block mb-0.5">
                          Min Hours
                        </label>
                        <input
                          type="number"
                          min={0}
                          required
                          value={tier.minBookingAgeHours}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setTiers((prev) =>
                              prev.map((t, i) =>
                                i === idx ? { ...t, minBookingAgeHours: val } : t
                              )
                            );
                          }}
                          className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
                        />
                      </div>
                      <div>
                        <label className="text-slate-500 block mb-0.5">
                          Max Hours (blank = ∞)
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={tier.maxBookingAgeHours ?? ""}
                          onChange={(e) => {
                            const val =
                              e.target.value === ""
                                ? null
                                : Number(e.target.value);
                            setTiers((prev) =>
                              prev.map((t, i) =>
                                i === idx ? { ...t, maxBookingAgeHours: val } : t
                              )
                            );
                          }}
                          className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
                        />
                      </div>
                      <div>
                        <label className="text-slate-500 block mb-0.5">
                          Refund %
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step="0.01"
                          required
                          value={tier.refundPercentage}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setTiers((prev) =>
                              prev.map((t, i) =>
                                i === idx ? { ...t, refundPercentage: val } : t
                              )
                            );
                          }}
                          className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
                        />
                      </div>
                      <div>
                        <label className="text-slate-500 block mb-0.5">
                          Fixed Deduction (₹)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={tier.fixedDeduction}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setTiers((prev) =>
                              prev.map((t, i) =>
                                i === idx ? { ...t, fixedDeduction: val } : t
                              )
                            );
                          }}
                          className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={activateImmediately}
                  onChange={(e) => setActivateImmediately(e.target.checked)}
                  className="rounded text-blue-600"
                />
                Activate immediately upon creation
              </label>

              <button
                type="submit"
                disabled={savingPolicy}
                className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {savingPolicy && <Loader2 className="w-4 h-4 animate-spin" />}
                Publish Policy Version
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Detail & Audit Modal */}
      {selectedRefund && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200">
            <div className="sticky top-0 bg-white z-10 flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Refund Details & Audit Trail
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedRefund.refundReference} · Customer:{" "}
                  {selectedRefund.customerEmail}
                </p>
              </div>
              <button
                onClick={() => setSelectedRefund(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <RefundStatusTracker refund={selectedRefund} />

              {/* Admin Action Controls */}
              {selectedRefund.status !== "COMPLETED" && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                  <h3 className="text-xs font-bold uppercase text-slate-600">
                    Admin Settlement Controls
                  </h3>

                  {selectedRefund.status === "FAILED" ? (
                    <button
                      disabled={actionLoadingId === selectedRefund.id}
                      onClick={() => handleRetry(selectedRefund.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 disabled:opacity-50"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Retry Failed Refund
                    </button>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap gap-2">
                        <button
                          disabled={actionLoadingId === selectedRefund.id}
                          onClick={() => handleProcess(selectedRefund.id, false)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50"
                        >
                          <Play className="w-3.5 h-3.5" />
                          Advance Refund Status
                        </button>
                        <button
                          disabled={actionLoadingId === selectedRefund.id}
                          onClick={() => handleProcess(selectedRefund.id, true)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Simulate Gateway Failure
                        </button>
                      </div>
                      <input
                        type="text"
                        value={failReasonInput}
                        onChange={(e) => setFailReasonInput(e.target.value)}
                        placeholder="Failure reason if simulating failure..."
                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Audit Logs */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Audit History
                </h3>
                {loadingAudit ? (
                  <p className="text-xs text-slate-500">Loading audit logs...</p>
                ) : auditLogs.length === 0 ? (
                  <p className="text-xs text-slate-500">No audit entries.</p>
                ) : (
                  <div className="space-y-2">
                    {auditLogs.map((log) => (
                      <div
                        key={log.id}
                        className="p-3 rounded-xl border border-slate-200 text-xs flex items-start justify-between gap-3"
                      >
                        <div>
                          <p className="font-semibold text-slate-800">
                            {log.action}{" "}
                            <span className="font-normal text-slate-500">
                              ({log.fromStatus || "NEW"} → {log.toStatus})
                            </span>
                          </p>
                          <p className="text-slate-600 mt-0.5">{log.details}</p>
                        </div>
                        <span className="text-slate-400 shrink-0">
                          {formatDateTime(log.createdAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
