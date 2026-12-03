import { FlightStatusEnum } from "@/types";

export function formatTime(iso?: string | null): string {
  if (!iso) return "--:--";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function formatDate(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
}

export function formatDuration(minutes: number): string {
  if (minutes <= 0) return "0 min";
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs > 0 && mins > 0) return `${hrs}h ${mins}m`;
  if (hrs > 0) return hrs === 1 ? "1 hour" : `${hrs} hours`;
  return `${mins} min`;
}

export function getStatusBadgeConfig(status: FlightStatusEnum) {
  switch (status) {
    case "ON_TIME":
      return { bg: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" };
    case "LANDED":
      return { bg: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-600" };
    case "DELAYED":
      return { bg: "bg-amber-50 text-amber-800 border-amber-200", dot: "bg-amber-500" };
    case "BOARDING":
    case "DEPARTED":
    case "IN_AIR":
      return { bg: "bg-blue-50 text-blue-700 border-blue-200", dot: "bg-blue-600" };
    case "CANCELLED":
      return { bg: "bg-red-50 text-red-700 border-red-200", dot: "bg-red-600" };
    case "SCHEDULED":
    default:
      return { bg: "bg-slate-100 text-slate-700 border-slate-200", dot: "bg-slate-500" };
  }
}
