import { useEffect, useState } from "react";
import { getAdminHotels, createAdminHotel, updateAdminHotel } from "../api/adminApi";
import type { AdminHotel } from "../types/admin.types";
import { Plus, Edit2, Building2, X, Search, AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";

function HotelModal({ hotel, onClose, onSuccess }: { hotel: AdminHotel | null; onClose: () => void; onSuccess: () => void }) {
  const [form, setForm] = useState({
    name: hotel?.name || "",
    city: hotel?.city || "",
    address: hotel?.address || "",
    availableRooms: String(hotel?.availableRooms || ""),
    starRating: String(hotel?.starRating || "3"),
    pricePerNight: String(hotel?.pricePerNight || ""),
    active: hotel?.active !== false,
    imageUrl: "",
  });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const payload: any = {
        name: form.name, city: form.city, address: form.address || form.city,
        availableRooms: Number(form.availableRooms), starRating: Number(form.starRating),
        pricePerNight: Number(form.pricePerNight), active: form.active,
        imageUrl: form.imageUrl || undefined,
      };
      if (hotel) {
        await updateAdminHotel(hotel.id, payload);
        setMsg({ type: "success", text: "Hotel updated successfully!" });
      } else {
        await createAdminHotel(payload);
        setMsg({ type: "success", text: "Hotel created successfully!" });
      }
      setTimeout(() => { onSuccess(); onClose(); }, 1000);
    } catch (err: any) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto text-slate-900">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-5 py-4 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-emerald-600" />
            </div>
            {hotel ? `Edit Hotel #${hotel.id}` : "Add New Hotel"}
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {msg && (
            <div className={`text-xs p-3 rounded-lg flex items-center gap-2 border ${msg.type === "success" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"}`}>
              {msg.type === "success" ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-rose-600" />}
              {msg.text}
            </div>
          )}

          <div>
            <label className="text-xs text-slate-600 font-semibold block mb-1">Hotel Name</label>
            <input required value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="e.g. The Taj Palace" className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-600 font-semibold block mb-1">City</label>
              <input required value={form.city} onChange={e => setForm(f => ({...f, city: e.target.value}))} placeholder="e.g. Mumbai" className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
            </div>
            <div>
              <label className="text-xs text-slate-600 font-semibold block mb-1">Star Rating (1-5)</label>
              <input type="number" min="1" max="5" value={form.starRating} onChange={e => setForm(f => ({...f, starRating: e.target.value}))} className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-600 font-semibold block mb-1">Price per Night (₹)</label>
              <input required type="number" value={form.pricePerNight} onChange={e => setForm(f => ({...f, pricePerNight: e.target.value}))} placeholder="e.g. 4500" className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
            </div>
            <div>
              <label className="text-xs text-slate-600 font-semibold block mb-1">Available Rooms</label>
              <input required type="number" value={form.availableRooms} onChange={e => setForm(f => ({...f, availableRooms: e.target.value}))} placeholder="e.g. 20" className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-600 font-semibold block mb-1">Image URL (optional)</label>
            <input value={form.imageUrl} onChange={e => setForm(f => ({...f, imageUrl: e.target.value}))} placeholder="https://..." className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
            {form.imageUrl && <img src={form.imageUrl} alt="preview" className="mt-2 h-20 w-full object-cover rounded-lg border border-slate-200" onError={e => e.currentTarget.style.display = 'none'} />}
          </div>

          {hotel && (
            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input type="checkbox" checked={form.active} onChange={e => setForm(f => ({...f, active: e.target.checked}))} className="rounded border-slate-300 text-red-600 focus:ring-red-500" />
              <span className="text-sm font-medium text-slate-700">Active (visible in customer search)</span>
            </label>
          )}

          <button type="submit" disabled={loading} className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50 shadow-xs">
            {loading ? "Saving..." : hotel ? "Update Hotel" : "Create Hotel"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function HotelsManagementTab() {
  const [hotels, setHotels] = useState<AdminHotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterActive, setFilterActive] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [editing, setEditing] = useState<AdminHotel | null | "new">(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setHotels(await getAdminHotels());
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleToggle = async (h: AdminHotel) => {
    try {
      await updateAdminHotel(h.id, { active: !h.active });
      await load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const filtered = hotels.filter(h => {
    const q = search.toLowerCase();
    const matchSearch = !q || h.name.toLowerCase().includes(q) || h.city.toLowerCase().includes(q);
    const matchActive = filterActive === "ALL" || (filterActive === "ACTIVE" ? h.active : !h.active);
    return matchSearch && matchActive;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Hotel Management</h2>
          <p className="text-xs text-slate-500 mt-0.5">{hotels.length} hotels total in database</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={load}
            className="flex items-center gap-1.5 text-xs text-slate-700 bg-white hover:bg-slate-50 px-3 py-2 rounded-xl border border-slate-300 font-medium transition-all shadow-2xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button onClick={() => setEditing("new")} className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-xs">
            <Plus className="w-4 h-4" />
            Add Hotel
          </button>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <div className="flex-1 relative min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search hotel, city..." className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 shadow-2xs" />
        </div>
        {["ALL", "ACTIVE", "INACTIVE"].map(f => (
          <button key={f} onClick={() => setFilterActive(f as any)} className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${filterActive === f ? "bg-emerald-600 text-white shadow-xs" : "bg-white border border-slate-300 text-slate-600 hover:text-slate-900 hover:bg-slate-50"}`}>{f}</button>
        ))}
      </div>

      {error && <p className="text-xs text-rose-600 p-3 bg-rose-50 border border-rose-200 rounded-lg">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-3 text-center py-8 text-slate-400 text-xs animate-pulse">Loading hotels...</div>
        ) : filtered.length === 0 ? (
          <div className="col-span-3 text-center py-8 text-slate-500 text-xs">No hotels found.</div>
        ) : filtered.map(h => (
          <div key={h.id} className={`bg-white border rounded-xl p-5 space-y-3 shadow-xs hover:shadow-sm transition-all ${h.active ? "border-slate-200" : "border-slate-200/60 opacity-60 bg-slate-50/50"}`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="font-bold text-slate-900 text-sm">{h.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{h.city} · <span className="text-amber-500 font-semibold">{h.starRating}★</span></p>
              </div>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                h.active 
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                  : "bg-slate-100 text-slate-600 border-slate-200"
              }`}>
                {h.active ? "ACTIVE" : "INACTIVE"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-600 font-medium pt-1 border-t border-slate-100">
              <span>₹{Math.round(Number(h.pricePerNight || 0)).toLocaleString("en-IN")}<span className="text-slate-400">/night</span></span>
              <span>{h.availableRooms} rooms available</span>
            </div>
            {h.hasActiveBookings && <p className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md inline-block font-medium">🔖 Has active bookings</p>}
            <div className="flex gap-2 pt-1">
              <button onClick={() => setEditing(h)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border border-slate-300 hover:border-sky-500 hover:bg-sky-50 text-slate-600 hover:text-sky-700 text-xs font-semibold transition-all">
                <Edit2 className="w-3.5 h-3.5" />Edit
              </button>
              <button onClick={() => handleToggle(h)} className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border text-xs font-semibold transition-all ${
                h.active 
                  ? "border-slate-300 hover:border-rose-500 hover:bg-rose-50 text-slate-600 hover:text-rose-700" 
                  : "border-slate-300 hover:border-emerald-500 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700"
              }`}>
                {h.active ? "Deactivate" : "Activate"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing !== null && (
        <HotelModal
          hotel={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSuccess={load}
        />
      )}
    </div>
  );
}
