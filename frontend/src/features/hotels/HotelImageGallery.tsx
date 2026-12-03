"use client";

import React, { useState } from "react";
import HotelImageWithFallback from "./HotelImageWithFallback";

interface HotelImageGalleryProps {
  images: string[];
  hotelName: string;
}

export default function HotelImageGallery({
  images,
  hotelName,
}: HotelImageGalleryProps) {
  const uniqueImages = Array.from(new Set(images.filter(Boolean)));
  const [selectedIdx, setSelectedIdx] = useState(0);
  const mainSrc = uniqueImages[selectedIdx] || uniqueImages[0];

  return (
    <div className="space-y-2.5">
      <div className="h-72 sm:h-96 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
        <HotelImageWithFallback
          src={mainSrc}
          alt={`${hotelName} photo ${selectedIdx + 1}`}
          className="w-full h-full object-cover"
        />
      </div>

      {uniqueImages.length > 1 && (
        <div className="grid grid-cols-4 gap-2.5">
          {uniqueImages.slice(0, 4).map((url, idx) => (
            <button
              key={url + idx}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`h-20 rounded-xl overflow-hidden border-2 transition-all ${
                selectedIdx === idx
                  ? "border-blue-600 ring-2 ring-blue-100"
                  : "border-transparent opacity-80 hover:opacity-100"
              }`}
            >
              <HotelImageWithFallback
                src={url}
                alt={`${hotelName} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
