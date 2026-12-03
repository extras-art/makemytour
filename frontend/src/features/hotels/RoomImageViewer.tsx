"use client";

import React, { useState } from "react";
import { X, ChevronLeft, ChevronRight, ImageOff } from "lucide-react";
import { RoomImageDto } from "@/types";

interface RoomImageViewerProps {
  images: RoomImageDto[];
  initialIndex: number;
  roomName: string;
  onClose: () => void;
}

export default function RoomImageViewer({
  images,
  initialIndex,
  roomName,
  onClose,
}: RoomImageViewerProps) {
  const [index, setIndex] = useState(initialIndex);
  const [failed, setFailed] = useState<Record<number, boolean>>({});

  if (images.length === 0) return null;
  const current = images[index] || images[0];

  return (
    <div className="fixed inset-0 z-[70] bg-slate-950/90 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-4xl flex items-center justify-between text-white mb-3">
        <div>
          <p className="text-sm font-bold">{roomName}</p>
          <p className="text-xs text-slate-300">
            {current.caption || "Room Preview"} ({index + 1} / {images.length})
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
          aria-label="Close full-size image viewer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="relative w-full max-w-4xl h-[65vh] bg-slate-900 rounded-2xl overflow-hidden flex items-center justify-center border border-white/10">
        {failed[index] ? (
          <div className="flex flex-col items-center gap-2 text-slate-400 text-sm">
            <ImageOff className="w-10 h-10" />
            <span>Preview image unavailable</span>
          </div>
        ) : (
          <img
            src={current.imageUrl}
            alt={current.caption || roomName}
            onError={() => setFailed((prev) => ({ ...prev, [index]: true }))}
            className="max-w-full max-h-full object-contain"
          />
        )}

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setIndex((i) => (i - 1 + images.length) % images.length)
              }
              className="absolute left-3 p-2.5 rounded-full bg-white/15 hover:bg-white/30 text-white"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % images.length)}
              className="absolute right-3 p-2.5 rounded-full bg-white/15 hover:bg-white/30 text-white"
              aria-label="Next image"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
