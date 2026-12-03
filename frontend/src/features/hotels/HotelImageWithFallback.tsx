"use client";

import React, { useState } from "react";
import { Building2 } from "lucide-react";

interface HotelImageWithFallbackProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
}

export default function HotelImageWithFallback({
  src,
  alt,
  className = "w-full h-full object-cover",
}: HotelImageWithFallbackProps) {
  const [errored, setErrored] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (!src || errored) {
    return (
      <div
        className={`bg-gradient-to-br from-slate-100 to-blue-50 flex flex-col items-center justify-center text-slate-400 ${className}`}
      >
        <Building2 className="w-8 h-8 mb-1 text-blue-300" />
        <span className="text-[11px] font-medium text-slate-500">MakeMyTour Stay</span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-slate-100 overflow-hidden">
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-slate-200" />
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        className={`${className} transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
