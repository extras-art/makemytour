"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Plane,
  Hotel,
  Home,
  Umbrella,
  Train,
  Bus,
  Car,
  Compass,
  FileCheck,
  CreditCard,
  ShieldCheck,
} from "lucide-react";

export const TRAVEL_SERVICES = [
  { slug: "flights", label: "Flights", href: "/", icon: Plane, implemented: true },
  { slug: "hotels", label: "Hotels", href: "/hotels", icon: Hotel, implemented: true },
  { slug: "villas-homestays", label: "Villas & Homestays", href: "/services/villas-homestays", icon: Home, implemented: false },
  { slug: "holiday-packages", label: "Holiday Packages", href: "/services/holiday-packages", icon: Umbrella, implemented: false },
  { slug: "trains", label: "Trains", href: "/services/trains", icon: Train, implemented: false },
  { slug: "buses", label: "Buses", href: "/services/buses", icon: Bus, implemented: false },
  { slug: "cabs", label: "Cabs", href: "/services/cabs", icon: Car, implemented: false },
  { slug: "tours-attractions", label: "Tours & Attractions", href: "/services/tours-attractions", icon: Compass, implemented: false },
  { slug: "visa", label: "Visa", href: "/services/visa", icon: FileCheck, implemented: false },
  { slug: "forex", label: "Forex Card & Currency", href: "/services/forex", icon: CreditCard, implemented: false },
  { slug: "travel-insurance", label: "Travel Insurance", href: "/services/travel-insurance", icon: ShieldCheck, implemented: false },
];

export default function TravelServiceBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Travel services"
      className="bg-white rounded-2xl border border-slate-200 shadow-sm px-2.5 sm:px-3 py-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <div className="flex items-center justify-between gap-1.5 sm:gap-2 min-w-max">
        {TRAVEL_SERVICES.map((svc) => {
          const Icon = svc.icon;
          const isFlightsActive =
            svc.slug === "flights" &&
            (pathname === "/" || pathname?.startsWith("/flights"));
          const isHotelsActive =
            svc.slug === "hotels" && pathname?.startsWith("/hotels");
          const isServiceActive = !svc.implemented && pathname === svc.href;
          const active = isFlightsActive || isHotelsActive || isServiceActive;

          return (
            <Link
              key={svc.slug}
              href={svc.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-1.5 px-3 py-2 rounded-xl text-center transition-colors min-w-[78px] sm:min-w-[84px] ${
                active
                  ? "text-blue-600 bg-blue-50/80 border-b-2 border-blue-600"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Icon
                className={`w-5 h-5 ${active ? "text-blue-600" : "text-slate-500"}`}
              />
              <span className="text-[11px] font-semibold leading-tight whitespace-nowrap">
                {svc.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
