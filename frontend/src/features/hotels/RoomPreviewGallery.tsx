"use client";

import React, { useState } from "react";
import {
  X,
  Maximize2,
  BedDouble,
  Users,
  Maximize,
  Eye,
  Coffee,
  ImageOff,
  Layers,
} from "lucide-react";
import { RoomTypeDto } from "@/types";
import { getRoomFallbackImages } from "@/config/roomImages";
import RoomAmenities from "./RoomAmenities";
import RoomAvailabilityBadge from "./RoomAvailabilityBadge";
import RoomImageViewer from "./RoomImageViewer";

interface RoomPreviewGalleryProps {
  room: RoomTypeDto;
  requestedRooms: number;
  nights: number;
  onClose: () => void;
  onSelect: (room: RoomTypeDto) => void;
}

function formatINR(val: number) {
  return `₹${Math.round(Number(val || 0)).toLocaleString("en-IN")}`;
}

export default function RoomPreviewGallery({
  room,
  requestedRooms,
  nights,
  onClose,
  onSelect,
}: RoomPreviewGalleryProps) {
  const images =
    room.roomImages && room.roomImages.length > 0
      ? room.roomImages
      : getRoomFallbackImages(room.roomCategory);

  const [activeIdx, setActiveIdx] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [failedMap, setFailedMap] = useState<Record<number, boolean>>({});

  const activeImg = images[activeIdx] || images[0];

  return (
    <>
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl overflow-hidden my-auto">
          {/* Header */}
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-blue-600 text-white">
                <Layers className="w-3 h-3" />
                {room.roomCategory || "ROOM"}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                {room.roomName}
              </h3>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-200/70 text-slate-700">
                3D-Inspired Room Preview
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600"
              aria-label="Close room preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Large Preview + Thumbnails */}
            <div className="lg:col-span-7 space-y-3">
              <div className="relative h-64 sm:h-80 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center group">
                {failedMap[activeIdx] ? (
                  <div className="flex flex-col items-center gap-2 text-slate-400 text-xs">
                    <ImageOff className="w-8 h-8" />
                    <span>Room preview image unavailable</span>
                  </div>
                ) : (
                  <img
                    src={activeImg.imageUrl}
                    alt={activeImg.caption || room.roomName}
                    onError={() =>
                      setFailedMap((prev) => ({ ...prev, [activeIdx]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                )}

                <div className="absolute bottom-3 left-3 bg-slate-900/75 text-white text-[11px] font-medium px-2.5 py-1 rounded-lg">
                  {activeImg.caption || "Interior Perspective"}
                </div>

                <button
                  type="button"
                  onClick={() => setViewerOpen(true)}
                  className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/90 hover:bg-white text-slate-900 text-xs font-semibold shadow-sm"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
                  Full View
                </button>
              </div>

              {/* Thumbnails */}
              <div className="grid grid-cols-3 gap-2.5">
                {images.map((img, idx) => (
                  <button
                    key={img.id ?? idx}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`relative h-16 rounded-xl overflow-hidden border-2 transition-all ${
                      idx === activeIdx
                        ? "border-blue-600 ring-2 ring-blue-100"
                        : "border-slate-200 hover:border-slate-300 opacity-80 hover:opacity-100"
                    }`}
                  >
                    {failedMap[idx] ? (
                      <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-400">
                        <ImageOff className="w-4 h-4" />
                      </div>
                    ) : (
                      <img
                        src={img.imageUrl}
                        alt={img.caption || `View ${idx + 1}`}
                        onError={() =>
                          setFailedMap((prev) => ({ ...prev, [idx]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Specs, Amenities & Select */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <RoomAvailabilityBadge
                    availableRooms={room.availableRoomsForStay}
                    requestedRooms={requestedRooms}
                    bookable={room.bookable}
                  />
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {room.description}
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <BedDouble className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>{room.bedConfiguration}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <Maximize className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>{room.roomSizeSqft || 280} sq ft</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <Users className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>
                      Max {room.maxAdults}A, {room.maxChildren}C
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <Eye className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>{room.roomView || "City View"}</span>
                  </div>
                  <div className="col-span-2 flex items-center gap-1.5 text-emerald-700 font-semibold pt-1 border-t border-slate-200">
                    <Coffee className="w-3.5 h-3.5 shrink-0" />
                    <span>{room.mealPlan}</span>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-900 mb-1.5">
                    Room Amenities
                  </p>
                  <RoomAmenities amenities={room.amenities || []} initialLimit={6} />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xl font-extrabold text-slate-900">
                    {formatINR(room.effectivePricePerNight)}
                    <span className="text-xs font-normal text-slate-500">
                      {" "}
                      / night
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Total ({nights}N × {requestedRooms}R):{" "}
                    <strong>{formatINR(room.totalStayPrice)}</strong>
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!room.bookable}
                  onClick={() => {
                    onSelect(room);
                    onClose();
                  }}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-xs font-bold transition-colors"
                >
                  Select Room
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {viewerOpen && (
        <RoomImageViewer
          images={images}
          initialIndex={activeIdx}
          roomName={room.roomName}
          onClose={() => setViewerOpen(false)}
        />
      )}
    </>
  );
}
