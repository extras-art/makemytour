import { useEffect, useState } from "react";
import { getAdminUsers, getAdminUserDetail, updateAdminUserRole } from "../api/adminApi";
import type { AdminUser, AdminUserDetail, AdminBooking } from "../types/admin.types";
import { Search, ChevronRight, X, Shield, RefreshCw } from "lucide-react";

function RoleBadge({ role }: { role: string }) {
  const isAdmin = role === "ROLE_ADMIN" || role === "ADMIN";
  return (
    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
      isAdmin 
        ? "bg-rose-50 text-rose-700 border-rose-200" 
        : "bg-slate-100 text-slate-700 border-slate-200"
    }`}>
      {isAdmin ? "ADMIN" : "USER"}
    </span>
  );
}

function UserDrawer({ user, onClose, currentAdminEmail }: { user: AdminUser; onClose: () => void; currentAdminEmail?: string }) {
  const [detail, setDetail] = useState<AdminUserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [roleLoading, setRoleLoading] = useState(false);
  const [roleMsg, setRoleMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    setLoading(true);
    getAdminUserDetail(user.id).then(setDetail).catch(() => {}).finally(() => setLoading(false));
  }, [user.id]);

  const handleRoleToggle = async () => {
    if (!detail) return;
    if (detail.user.email === currentAdminEmail) {
      setRoleMsg({ type: "error", text: "You cannot change your own role (self-lockout protection)." });
      return;
    }
    setRoleLoading(true);
    setRoleMsg(null);
    const newRole = detail.user.role === "ROLE_ADMIN" ? "ROLE_USER" : "ROLE_ADMIN";
    try {
      const updated = await updateAdminUserRole(user.id, newRole);
      setDetail(d => d ? { ...d, user: updated } : d);
      setRoleMsg({ type: "success", text: `Role updated to ${newRole}` });
    } catch (err: any) {
      setRoleMsg({ type: "error", text: err.message });
    } finally {
      setRoleLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white border-l border-slate-200 h-full overflow-y-auto shadow-2xl flex flex-col text-slate-900">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-5 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">{user.name}</h3>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Profile */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 font-semibold uppercase">Role</span>
              <RoleBadge role={detail?.user.role || user.role} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">Phone</span>
              <span className="text-sm font-medium text-slate-800">{user.phone || "—"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">Joined</span>
              <span className="text-sm font-medium text-slate-800">{user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN") : "—"}</span>
            </div>
          </div>

          {/* Role toggle */}
          {roleMsg && (
            <div className={`text-xs p-3 rounded-lg border ${roleMsg.type === "success" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"}`}>
              {roleMsg.text}
            </div>
          )}
          <button
            onClick={handleRoleToggle}
            disabled={roleLoading}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium border border-slate-300 hover:border-red-500 hover:bg-red-50 hover:text-red-600 text-slate-700 transition-all disabled:opacity-50"
          >
            <Shield className="w-4 h-4 text-red-500" />
            {roleLoading ? "Updating..." : `Switch to ${detail?.user.role === "ROLE_ADMIN" ? "ROLE_USER" : "ROLE_ADMIN"}`}
          </button>

          {/* Bookings */}
          <div>
            <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">Booking History ({detail?.bookings.length || 0})</h4>
            {loading ? (
              <p className="text-xs text-slate-400 animate-pulse">Loading bookings...</p>
            ) : (
              <div className="space-y-2">
                {(detail?.bookings || []).map((b: AdminBooking) => (
                  <div key={b.id} className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-slate-800">{b.entityName}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        b.status === "CONFIRMED" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                        b.status === "CANCELLED" ? "bg-rose-50 text-rose-700 border-rose-200" :
                        "bg-amber-50 text-amber-700 border-amber-200"
                      }`}>{b.status}</span>
                    </div>
                    <p className="text-xs text-slate-500">₹{Number(b.totalPrice).toLocaleString("en-IN")} · {b.type} · Qty: {b.quantity}</p>
                  </div>
                ))}
                {detail?.bookings.length === 0 && <p className="text-xs text-slate-400 italic">No bookings yet.</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UsersManagementTab({ currentAdminEmail }: { currentAdminEmail?: string }) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [selected, setSelected] = useState<AdminUser | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminUsers(search || undefined, roleFilter || undefined);
      setUsers(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); load(); };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">User Management</h2>
          <p className="text-xs text-slate-500 mt-0.5">{users.length} registered users</p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-1.5 text-xs text-slate-700 bg-white hover:bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-300 font-medium transition-all shadow-2xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 shadow-2xs"
          />
        </div>
        <select
          value={roleFilter}
          onChange={e => setRoleFilter(e.target.value)}
          className="bg-white border border-slate-300 rounded-lg text-sm text-slate-700 px-3 py-2 focus:outline-none focus:border-red-500 shadow-2xs"
        >
          <option value="">All Roles</option>
          <option value="ROLE_USER">USER</option>
          <option value="ROLE_ADMIN">ADMIN</option>
        </select>
        <button type="submit" className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors shadow-xs">
          Search
        </button>
      </form>

      {error && <p className="text-xs text-rose-600 p-3 bg-rose-50 border border-rose-200 rounded-lg">{error}</p>}

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">User</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Role</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Joined</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-slate-800">
            {loading ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-400 text-xs animate-pulse">Loading users...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500 text-xs">No users found.</td></tr>
            ) : users.map(u => (
              <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-900">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </td>
                <td className="px-4 py-3"><RoleBadge role={u.role} /></td>
                <td className="px-4 py-3 text-xs text-slate-500">{u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-IN") : "—"}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => setSelected(u)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <UserDrawer
          user={selected}
          onClose={() => setSelected(null)}
          currentAdminEmail={currentAdminEmail}
        />
      )}
    </div>
  );
}
