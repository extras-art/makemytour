import React, { useEffect, useState } from "react";
import {
  BarChart3,
  RefreshCw,
} from "lucide-react";
import type { CancellationTrendStats } from "../types/cancellation.types";
import { CANCELLATION_REASONS } from "../types/cancellation.types";
import { getCancellationReasonAnalytics } from "../api/cancellationApi";

export default function CancellationReasonAnalyticsWidget() {
  const [stats, setStats] = useState<CancellationTrendStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getCancellationReasonAnalytics();
      setStats(data);
    } catch (err: any) {
      setError(err.message || "Failed to load cancellation analytics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const getReasonLabel = (key: string): string => {
    const found = CANCELLATION_REASONS.find((r) => r.value === key);
    return found ? found.label : key.replace(/_/g, " ");
  };

  const total = stats?.totalCancellations || 0;

  // Sort reasons by count descending
  const sortedReasons = stats?.reasonCounts
    ? Object.entries(stats.reasonCounts)
        .filter(([_, count]) => count > 0)
        .sort((a, b) => b[1] - a[1])
    : [];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4 text-slate-900">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center text-red-600">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 leading-tight">
              Cancellation & Policy Refund Analytics
            </h3>
            <p className="text-[11px] text-slate-500">
              Real-time intelligence on customer cancellation drivers and financial disbursements
            </p>
          </div>
        </div>
        <button
          onClick={fetchStats}
          disabled={loading}
          className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition disabled:opacity-50"
          title="Refresh analytics"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {error ? (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
          {error}
        </div>
      ) : loading && !stats ? (
        <div className="py-6 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-red-600" />
          <span>Aggregating cancellation records...</span>
        </div>
      ) : (
        <>
          {/* Key Metric Tiles */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Total Cancellations
              </span>
              <span className="text-lg font-bold text-slate-900 font-mono mt-0.5 block">
                {stats?.totalCancellations || 0}
              </span>
            </div>

            <div className="bg-emerald-50/60 p-3 rounded-lg border border-emerald-200">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">
                Total Disbursed
              </span>
              <span className="text-lg font-bold text-emerald-800 font-mono mt-0.5 block">
                ₹{stats?.totalRefundedAmount?.toLocaleString() || 0}
              </span>
            </div>

            <div className="bg-amber-50/60 p-3 rounded-lg border border-amber-200">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">
                Pending Approval
              </span>
              <span className="text-lg font-bold text-amber-800 font-mono mt-0.5 block">
                {stats?.pendingRefundsCount || 0}
              </span>
            </div>

            <div className="bg-purple-50/60 p-3 rounded-lg border border-purple-200">
              <span className="text-[10px] uppercase font-bold text-purple-700 block">
                Completed Refunds
              </span>
              <span className="text-lg font-bold text-purple-800 font-mono mt-0.5 block">
                {stats?.completedRefundsCount || 0}
              </span>
            </div>
          </div>

          {/* Reason Breakdown Bars */}
          <div className="space-y-2 pt-1">
            <span className="text-xs font-semibold text-slate-700 block">
              Top Cancellation Drivers
            </span>
            {sortedReasons.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">
                No cancellation records recorded yet.
              </p>
            ) : (
              <div className="space-y-2">
                {sortedReasons.map(([reasonKey, count]) => {
                  const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
                  return (
                    <div key={reasonKey} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-700 truncate font-medium">
                          {getReasonLabel(reasonKey)}
                        </span>
                        <span className="text-slate-500 font-mono text-[11px] ml-2 flex-shrink-0">
                          {count} ({percentage}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
                        <div
                          className="h-full bg-gradient-to-r from-red-500 to-amber-500 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
