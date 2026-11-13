import {
  LayoutDashboard,
  Users,
  Plane,
  Building2,
  BookOpen,
  ClipboardList,
  LogOut,
  ShieldCheck,
  ChevronRight,
  X,
} from "lucide-react";
import { useDispatch } from "react-redux";
import { clearUser } from "@/store";
import { logout as apiLogout } from "@/api";
import { useRouter } from "next/router";
import type { AdminTab } from "../types/admin.types";

interface SidebarItem {
  id: AdminTab;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}

const NAV_ITEMS: SidebarItem[] = [
  { id: "overview", label: "Dashboard Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: "users", label: "User Management", icon: <Users className="w-4 h-4" /> },
  { id: "flights", label: "Flight Management", icon: <Plane className="w-4 h-4" /> },
  { id: "hotels", label: "Hotel Management", icon: <Building2 className="w-4 h-4" /> },
  { id: "bookings", label: "Booking & Refund Mgmt", icon: <BookOpen className="w-4 h-4" /> },
  { id: "audit", label: "Admin Activity Logs", icon: <ClipboardList className="w-4 h-4" /> },
];

interface Props {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  adminEmail?: string;
  adminName?: string;
  children: React.ReactNode;
}

export default function AdminSidebarLayout({
  activeTab,
  onTabChange,
  adminEmail,
  adminName,
  children,
}: Props) {
  const dispatch = useDispatch();
  const router = useRouter();

  const handleLogout = async () => {
    try { await apiLogout(); } catch {}
    dispatch(clearUser());
    router.push("/");
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-200 fixed inset-y-0 left-0 z-30">
        {/* Logo */}
        <div className="p-5 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 leading-none">MakeMyTour</p>
              <p className="text-[10px] text-red-600 font-mono uppercase tracking-wider font-semibold">Command Center</p>
            </div>
          </div>
        </div>

        {/* Admin Info */}
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/50">
          <p className="text-xs text-slate-600 font-medium truncate">{adminEmail || "admin@makemytour.com"}</p>
          <p className="text-[10px] mt-0.5 font-bold text-red-600 uppercase tracking-wider">Administrator</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <p className="px-3 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Navigation</p>
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  isActive
                    ? "bg-red-50 text-red-600 border-l-4 border-red-600 font-semibold shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span className={isActive ? "text-red-600" : "text-slate-500"}>{item.icon}</span>
                <span className="flex-1 text-left">{item.label}</span>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-red-600" />}
              </button>
            );
          })}
        </nav>

        {/* Footer actions */}
        <div className="p-3 border-t border-slate-200 space-y-1 bg-white">
          <button
            onClick={() => router.push("/")}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all font-medium"
          >
            <X className="w-4 h-4 text-slate-400" />
            Back to Site
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-600 hover:text-red-700 hover:bg-red-50 transition-all font-medium"
          >
            <LogOut className="w-4 h-4 text-red-500" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile top nav */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-red-600 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-bold text-slate-900">Admin Panel</span>
        </div>
        <button onClick={handleLogout} className="text-red-600 text-sm font-semibold hover:text-red-700">
          Logout
        </button>
      </div>

      {/* Mobile tab bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 flex overflow-x-auto shadow-md">
        {NAV_ITEMS.map((item) => (
          <button
            key={`m-${item.id}`}
            onClick={() => onTabChange(item.id)}
            className={`flex-1 min-w-[60px] flex flex-col items-center py-2 px-1 text-[10px] transition-all ${
              activeTab === item.id ? "text-red-600 font-semibold" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {item.icon}
            <span className="mt-0.5 truncate">{item.label.split(" ")[0]}</span>
          </button>
        ))}
      </div>

      {/* Main content */}
      <main className="flex-1 lg:ml-64 pt-14 lg:pt-0 pb-16 lg:pb-0 overflow-y-auto bg-slate-50 min-h-screen text-slate-900">
        {children}
      </main>
    </div>
  );
}
