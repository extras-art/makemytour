"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ShieldAlert,
  EyeOff,
  RotateCcw,
  Trash2,
  Flag,
  RefreshCw,
  Loader2,
  X,
} from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { ReviewDto, ReviewReportDto } from "@/types";
import {
  fetchAdminReviewReports,
  fetchAdminReviews,
  hideAdminReview,
  removeAdminReview,
  restoreAdminReview,
} from "@/services/reviewService";

export default function AdminReviewsPage() {
  const { user, token } = useSelector((s: RootState) => s.auth);
  const isAdmin = Boolean(user && token && user.role === "ROLE_ADMIN");

  const [reviews, setReviews] = useState<ReviewDto[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [reportsTarget, setReportsTarget] = useState<ReviewDto | null>(null);
  const [reports, setReports] = useState<ReviewReportDto[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);

  const loadReviews = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminReviews({
        status: statusFilter || undefined,
        page,
        size: 15,
      });
      setReviews(data.content);
      setTotalPages(data.totalPages);
    } catch {
      setError("Failed to load reviews for moderation.");
    } finally {
      setLoading(false);
    }
  }, [isAdmin, statusFilter, page]);

  useEffect(() => {
    if (isAdmin) loadReviews();
  }, [isAdmin, loadReviews]);

  const openReports = async (rev: ReviewDto) => {
    setReportsTarget(rev);
    setLoadingReports(true);
    try {
      const list = await fetchAdminReviewReports(rev.id);
      setReports(list);
    } catch {
      setReports([]);
    } finally {
      setLoadingReports(false);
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
          Review Management is restricted to administrators (ROLE_ADMIN).
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Review Management
          </h1>
          <p className="text-sm text-slate-500">
            Moderate flight & hotel reviews, inspect user reports, and hide or
            restore reviews.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setPage(0);
              setStatusFilter(e.target.value);
            }}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="HIDDEN">HIDDEN</option>
            <option value="REMOVED">REMOVED</option>
          </select>
          <button
            type="button"
            onClick={loadReviews}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-3 px-4">Reviewer</th>
                <th className="py-3 px-4">Target</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Review</th>
                <th className="py-3 px-4">Reports</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <Loader2 className="w-5 h-5 animate-spin inline mr-2" />
                    Loading reviews...
                  </td>
                </tr>
              ) : reviews.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    No reviews found.
                  </td>
                </tr>
              ) : (
                reviews.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {r.authorName}
                      <div className="text-[11px] font-normal text-slate-400">
                        {r.createdAt?.slice(0, 10)}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                        {r.targetType}
                      </span>
                      <div className="text-slate-600 mt-1">{r.targetLabel}</div>
                    </td>
                    <td className="py-3 px-4 font-bold">{r.rating}/5</td>
                    <td className="py-3 px-4 max-w-xs text-xs text-slate-700">
                      {r.title && (
                        <p className="font-semibold text-slate-900">{r.title}</p>
                      )}
                      <p className="line-clamp-2">{r.comment}</p>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => openReports(r)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-blue-600"
                      >
                        <Flag className="w-3.5 h-3.5" />
                        {r.reportCount}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                          r.status === "ACTIVE"
                            ? "bg-emerald-50 text-emerald-700"
                            : r.status === "HIDDEN"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                      {r.status === "ACTIVE" ? (
                        <button
                          type="button"
                          onClick={async () => {
                            await hideAdminReview(r.id);
                            loadReviews();
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700"
                        >
                          <EyeOff className="w-3.5 h-3.5" />
                          Hide
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={async () => {
                            await restoreAdminReview(r.id);
                            loadReviews();
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Restore
                        </button>
                      )}

                      {r.status !== "REMOVED" && (
                        <button
                          type="button"
                          onClick={async () => {
                            await removeAdminReview(r.id);
                            loadReviews();
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 text-xs">
            <span>
              Page {page + 1} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {reportsTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Reports for Review #{reportsTarget.id}
              </h3>
              <button
                type="button"
                onClick={() => setReportsTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {loadingReports ? (
              <p className="text-xs text-slate-500">Loading reports...</p>
            ) : reports.length === 0 ? (
              <p className="text-xs text-slate-500">
                No reports submitted for this review.
              </p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="p-3 rounded-xl border border-slate-200 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-semibold text-slate-800">
                      <span>{rep.reason.replace(/_/g, " ")}</span>
                      <span className="text-slate-400">
                        {rep.createdAt?.slice(0, 10)}
                      </span>
                    </div>
                    <p className="text-slate-600">By {rep.reporterName}</p>
                    {rep.comments && (
                      <p className="text-slate-700">{rep.comments}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
