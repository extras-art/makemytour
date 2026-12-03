"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Info, Clock, CheckCircle2, Plane, Hotel } from "lucide-react";
import TravelServiceBar, {
  TRAVEL_SERVICES,
} from "@/components/layout/TravelServiceBar";
import HotelImageWithFallback from "@/features/hotels/HotelImageWithFallback";
import ComingSoonModal from "./ComingSoonModal";
import {
  SERVICE_DEMO_DATA,
  SecondaryServiceSlug,
} from "./serviceDemoData";

interface ServiceDemoLandingProps {
  serviceSlug: string;
}

export default function ServiceDemoLanding({
  serviceSlug,
}: ServiceDemoLandingProps) {
  const [modalOpen, setModalOpen] = useState(false);

  const isKnown = Object.prototype.hasOwnProperty.call(
    SERVICE_DEMO_DATA,
    serviceSlug
  );
  const config = isKnown
    ? SERVICE_DEMO_DATA[serviceSlug as SecondaryServiceSlug]
    : null;
  const navMeta = TRAVEL_SERVICES.find((s) => s.slug === serviceSlug);
  const Icon = navMeta?.icon || Info;

  if (!config) {
    return (
      <div className="min-h-[calc(100vh-140px)] bg-slate-50 py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <TravelServiceBar />
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 text-center max-w-xl mx-auto space-y-4">
            <h1 className="text-2xl font-extrabold text-slate-900">
              Service Coming Soon
            </h1>
            <p className="text-sm text-slate-600">
              Explore our live Flights and Hotels booking modules while we
              prepare additional travel services.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold"
              >
                <Plane className="w-4 h-4" />
                Back to Flights
              </Link>
              <Link
                href="/hotels"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold"
              >
                <Hotel className="w-4 h-4 text-blue-600" />
                Explore Hotels
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-140px)] bg-slate-50 pb-12">
      {/* Hero Banner */}
      <section className="bg-gradient-to-b from-slate-900 to-slate-800 py-7 sm:py-9 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-5">
          <TravelServiceBar />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-white pt-1">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[11px] font-bold">
                  <Clock className="w-3 h-3" />
                  Coming Soon · Demo Preview
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
                <Icon className="w-7 h-7 text-blue-400 shrink-0" />
                <span>{config.name}</span>
              </h1>
              <p className="text-slate-300 text-xs sm:text-sm">
                {config.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Flights
              </Link>
              {config.showHotelsLink && (
                <Link
                  href="/hotels"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
                >
                  <Hotel className="w-3.5 h-3.5" />
                  Book Hotels Now
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Disclaimer Banner */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-900 flex items-center gap-2">
          <Info className="w-4 h-4 text-amber-700 shrink-0" />
          <span>{config.disclaimer}</span>
        </div>

        {/* Forex Special Section */}
        {config.forexPairs && config.forexPairs.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="text-base font-extrabold text-slate-900">
                  Popular Currency Pairs (Illustrative Demonstration Rates)
                </h2>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  Demo Only · Not Live
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {config.forexPairs.map((fp) => (
                  <div
                    key={fp.pair}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1"
                  >
                    <p className="text-xs font-bold text-blue-700">{fp.pair}</p>
                    <p className="text-lg font-extrabold text-slate-900">
                      {fp.illustrativeRate}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {fp.currency} · {fp.trendNote}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {config.forexBenefits && (
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <h2 className="text-base font-extrabold text-slate-900">
                  Forex Card Highlights
                </h2>
                <ul className="space-y-2 text-xs text-slate-600">
                  {config.forexBenefits.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Demonstration Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {config.cards.map((card) => (
            <div
              key={card.id}
              className="bg-white border border-slate-200 rounded-2xl shadow-xs hover:shadow-md transition-shadow overflow-hidden flex flex-col justify-between"
            >
              <div>
                {card.imageUrl && (
                  <div className="relative h-44 bg-slate-100">
                    <HotelImageWithFallback
                      src={card.imageUrl}
                      alt={card.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-slate-900/80 text-white text-[10px] font-bold">
                      Coming Soon
                    </span>
                  </div>
                )}

                <div className="p-4 sm:p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                      {card.badge}
                    </span>
                    {!card.imageUrl && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                        Coming Soon
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {card.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {card.subtitle}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {card.description}
                  </p>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px]">
                    {card.meta.map((m) => (
                      <div key={m.label}>
                        <span className="text-slate-400 block">{m.label}</span>
                        <span className="font-semibold text-slate-800">
                          {m.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-4 sm:px-5 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                <div>
                  {card.priceLabel ? (
                    <p className="text-sm font-extrabold text-slate-900">
                      {card.priceLabel}
                    </p>
                  ) : (
                    <p className="text-xs font-semibold text-slate-500">
                      Preview Only
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
                >
                  {card.ctaLabel}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ComingSoonModal
        open={modalOpen}
        serviceName={config.name}
        message={config.modalMessage}
        icon={Icon}
        showHotelsLink={config.showHotelsLink}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
