import React from "react";
import Link from "next/link";
import { ArrowLeft, Wrench } from "lucide-react";
import TravelServiceBar, { TRAVEL_SERVICES } from "@/components/layout/TravelServiceBar";

export default async function ServiceMaintenancePage({
  params,
}: {
  params: Promise<{ service: string }>;
}) {
  const { service } = await params;
  const matched = TRAVEL_SERVICES.find((s) => s.slug === service);
  const serviceName = matched ? matched.label : "Travel Service";

  return (
    <div className="min-h-[calc(100vh-140px)] bg-slate-50 py-8 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <TravelServiceBar />

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 sm:p-14 text-center max-w-xl mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-5">
            <Wrench className="w-7 h-7" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold mb-3">
            {serviceName}
          </span>
          <h1 className="text-2xl font-bold text-slate-900">Coming Soon!</h1>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            This travel service is currently under development. We are working to bring it to MakeMyTour soon.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
            <Link
              href="/flights"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors"
            >
              <span>Explore Flights</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
