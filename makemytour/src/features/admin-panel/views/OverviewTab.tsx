import { useEffect, useState } from "react";
import { getAdminOverview } from "../api/adminApi";
import type { AdminOverviewStats } from "../types/admin.types";
import {
  Users,
  Plane,
  Building2,
  BookOpen,
  TrendingUp,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";

function KpiCard({
  title,
  value,
  sub,
  icon,
  color,
}: {
  title: string;
  value: number | string;
  sub?: string;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="bg-white border border-slate-200 shadow-xs rounded-xl p-5 flex items-start gap-4">
      <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center flex-shrink-0`}>
        {icon}
      </div>
      <div>
        <p className="text-xs text-slate-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-slate-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function AvailabilityBar({ label, active, total }: { label: string; active: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((active / total) * 100);
  return (
    <div className="mb-4 last:mb-0">
      <div className="flex justify-between text-xs text-slate-600 mb-1.5 font-medium">
        <span>{label}</span>
        <span>{active}/{total} active ({pct}%)</span>
      </div>
      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function OverviewTab() {
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminOverview();
      setStats(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-500 text-sm animate-pulse flex items-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-red-600" />
          Loading dashboard...
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-8 text-center bg-white border border-slate-200 rounded-xl shadow-xs">
        <p className="text-rose-600 text-sm mb-3 font-medium">{error || "Failed to load overview"}</p>
        <button onClick={load} className="text-xs text-slate-600 font-semibold underline hover:text-slate-900">Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Dashboard Overview</h2>
          <p className="text-xs text-slate-500 mt-0.5">Real-time platform statistics & core database metrics</p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-1.5 text-xs text-slate-700 bg-white hover:bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-300 font-medium transition-all shadow-2xs"
        >
          <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
          Refresh
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Users" value={stats.totalUsers} icon={<Users className="w-5 h-5 text-blue-600" />} color="bg-blue-50 border border-blue-100" />
        <KpiCard title="Total Flights" value={stats.totalFlights} sub={`${stats.activeFlights} active`} icon={<Plane className="w-5 h-5 text-indigo-600" />} color="bg-indigo-50 border border-indigo-100" />
        <KpiCard title="Total Hotels" value={stats.totalHotels} sub={`${stats.activeHotels} active`} icon={<Building2 className="w-5 h-5 text-emerald-600" />} color="bg-emerald-50 border border-emerald-100" />
        <KpiCard title="Total Bookings" value={stats.totalBookings} sub={`${stats.confirmedBookings} confirmed`} icon={<BookOpen className="w-5 h-5 text-orange-600" />} color="bg-orange-50 border border-orange-100" />
      </div>

      {/* Booking stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-emerald-200/80 rounded-xl p-4 flex items-center gap-3 shadow-2xs">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Confirmed</p>
            <p className="text-xl font-bold text-emerald-700">{stats.confirmedBookings}</p>
          </div>
        </div>
        <div className="bg-white border border-rose-200/80 rounded-xl p-4 flex items-center gap-3 shadow-2xs">
          <div className="w-10 h-10 rounded-lg bg-rose-50 flex items-center justify-center flex-shrink-0">
            <XCircle className="w-5 h-5 text-rose-600" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Cancelled</p>
            <p className="text-xl font-bold text-rose-700">{stats.cancelledBookings}</p>
          </div>
        </div>
        <div className="bg-white border border-amber-200/80 rounded-xl p-4 flex items-center gap-3 shadow-2xs">
          <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center flex-shrink-0">
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Refund Pending</p>
            <p className="text-xl font-bold text-amber-700">{stats.refundPendingBookings}</p>
          </div>
        </div>
        <div className="bg-white border border-sky-200/80 rounded-xl p-4 flex items-center gap-3 shadow-2xs">
          <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-5 h-5 text-sky-600" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Refunded</p>
            <p className="text-xl font-bold text-sky-700">{stats.refundedBookings}</p>
          </div>
        </div>
      </div>

      {/* Availability bars */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Inventory Availability</h3>
        <AvailabilityBar label="Flights" active={stats.activeFlights} total={stats.totalFlights} />
        <AvailabilityBar label="Hotels" active={stats.activeHotels} total={stats.totalHotels} />
      </div>

      {/* Recent Registrations */}
      {stats.recentRegistrations.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Recent Registrations</h3>
          <div className="divide-y divide-slate-100">
            {stats.recentRegistrations.map((u) => (
              <div key={u.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="text-sm text-slate-900 font-medium">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  u.role === 'ROLE_ADMIN' 
                    ? 'bg-rose-50 text-rose-700 border-rose-200' 
                    : 'bg-slate-100 text-slate-700 border-slate-200'
                }`}>
                  {u.role === 'ROLE_ADMIN' ? 'ADMIN' : 'USER'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Bookings */}
      {stats.recentBookings.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Recent Bookings</h3>
          <div className="divide-y divide-slate-100">
            {stats.recentBookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between py-2.5">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${b.type === "FLIGHT" ? "bg-sky-50 text-sky-600" : "bg-emerald-50 text-emerald-600"}`}>
                    {b.type === "FLIGHT" ? <Plane className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
                  </div>
                  <div>
                    <p className="text-sm text-slate-900 font-medium">{b.entityName}</p>
                    <p className="text-xs text-slate-500">{b.customerName} · ₹{Number(b.totalPrice).toLocaleString("en-IN")}</p>
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  b.status === "CONFIRMED" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                  b.status === "CANCELLED" ? "bg-rose-50 text-rose-700 border-rose-200" :
                  "bg-amber-50 text-amber-700 border-amber-200"
                }`}>{b.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
