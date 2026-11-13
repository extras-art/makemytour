import { useEffect, useState } from "react";
import {
  getAdminBookings,
  updateBookingStatus,
} from "../api/adminApi";
import CancellationReasonAnalyticsWidget from "@/features/cancellation-refund/components/CancellationReasonAnalyticsWidget";
import type { AdminBooking } from "../types/admin.types";
import {
  Search,
  RefreshCw,
  Plane,
  Building2,
  CheckCircle,
  Clock,
  Ban,
  RotateCcw,
  AlertCircle,
} from "lucide-react";

export default function BookingsAndRefundsTab() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchBookings = async (status?: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminBookings(status === "ALL" ? undefined : status);
      setBookings(data);
    } catch (err: any) {
      setError(err.message || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings(statusFilter);
  }, [statusFilter]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleStatusChange = async (bookingId: number, newStatus: string) => {
    setProcessingId(bookingId);
    try {
      const updated = await updateBookingStatus(bookingId, newStatus);
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: updated.status } : b))
      );
      showToast(`Booking #${bookingId} status updated to ${newStatus}`);
    } catch (err: any) {
      alert(err.message || "Failed to update booking status");
    } finally {
      setProcessingId(null);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      b.id.toString().includes(term) ||
      b.customerName?.toLowerCase().includes(term) ||
      b.customerEmail?.toLowerCase().includes(term) ||
      b.entityName?.toLowerCase().includes(term)
    );
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle className="w-3 h-3 text-emerald-600" /> Confirmed
          </span>
        );
      case "REFUND_PENDING":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 animate-pulse">
            <Clock className="w-3 h-3 text-amber-600" /> Refund Pending
          </span>
        );
      case "REFUNDED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            <RotateCcw className="w-3 h-3 text-purple-600" /> Refunded
          </span>
        );
      case "CANCELLED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <Ban className="w-3 h-3 text-rose-600" /> Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-700 border border-slate-200 font-medium">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-emerald-500 animate-slideIn">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Booking & Refund Management</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time booking records and instant refund processing reflecting live on customer profile
          </p>
        </div>
        <button
          onClick={() => fetchBookings(statusFilter)}
          className="flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 hover:text-slate-900 hover:bg-slate-50 text-xs font-semibold transition shadow-2xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-rose-700 text-xs">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Cancellation Reason Analytics Widget */}
      <CancellationReasonAnalyticsWidget />

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-xs">
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {["ALL", "CONFIRMED", "REFUND_PENDING", "REFUNDED", "CANCELLED"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                statusFilter === st
                  ? "bg-red-600 text-white shadow-xs"
                  : "bg-white border border-slate-300 text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              {st === "ALL" ? "All Bookings" : st.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search customer, ID, or item..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 shadow-2xs"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-6 h-6 animate-spin text-red-600" />
            <p className="text-xs">Loading booking records...</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            No bookings found matching current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-600 border-b border-slate-200 font-semibold">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Item / Itinerary</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Total Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3 font-mono text-xs text-slate-500 font-semibold">
                      #{b.id}
                    </td>
                    <td className="px-4 py-3">
                      {b.type === "FLIGHT" ? (
                        <span className="inline-flex items-center gap-1.5 text-xs text-sky-700 font-semibold">
                          <Plane className="w-3.5 h-3.5 text-sky-600" /> Flight
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-semibold">
                          <Building2 className="w-3.5 h-3.5 text-emerald-600" /> Hotel
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{b.entityName}</p>
                      <p className="text-xs text-slate-500">
                        {b.type === "FLIGHT"
                          ? `${b.quantity} seat(s)`
                          : `${b.quantity} room(s) · ${b.nights || 1} night(s)`}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{b.customerName}</p>
                      <p className="text-xs text-slate-500 font-mono">{b.customerEmail}</p>
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">
                      ₹{b.totalPrice?.toLocaleString() || 0}
                    </td>
                    <td className="px-4 py-3">
                      {getStatusBadge(b.status)}
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      {b.status === "REFUND_PENDING" && (
                        <button
                          disabled={processingId === b.id}
                          onClick={() => handleStatusChange(b.id, "REFUNDED")}
                          className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shadow-xs transition disabled:opacity-50"
                        >
                          {processingId === b.id ? "Processing..." : "Approve & Refund"}
                        </button>
                      )}
                      {b.status === "CANCELLED" && (
                        <button
                          disabled={processingId === b.id}
                          onClick={() => handleStatusChange(b.id, "REFUND_PENDING")}
                          className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-300 rounded-lg text-xs font-semibold shadow-xs transition disabled:opacity-50"
                        >
                          {processingId === b.id ? "Processing..." : "Mark in Review"}
                        </button>
                      )}
                      {b.status === "CONFIRMED" && (
                        <button
                          disabled={processingId === b.id}
                          onClick={() => {
                            if (confirm(`Are you sure you want to cancel booking #${b.id}?`)) {
                              handleStatusChange(b.id, "CANCELLED");
                            }
                          }}
                          className="px-2.5 py-1 bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-700 border border-slate-300 hover:border-rose-300 rounded-lg text-xs font-medium transition disabled:opacity-50 shadow-2xs"
                        >
                          Cancel
                        </button>
                      )}
                      {b.status === "REFUNDED" && (
                        <span className="text-xs text-purple-700 font-semibold bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">Refund Credited</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
