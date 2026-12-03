"use client";

import React, { useState } from "react";
import { Star, Loader2 } from "lucide-react";

interface ReviewFormProps {
  initialRating?: number;
  initialTitle?: string;
  initialComment?: string;
  submitLabel?: string;
  onSubmit: (payload: {
    rating: number;
    title?: string;
    comment: string;
  }) => Promise<void>;
  onCancel?: () => void;
}

export default function ReviewForm({
  initialRating = 5,
  initialTitle = "",
  initialComment = "",
  submitLabel = "Submit Review",
  onSubmit,
  onCancel,
}: ReviewFormProps) {
  const [rating, setRating] = useState<number>(initialRating);
  const [title, setTitle] = useState<string>(initialTitle);
  const [comment, setComment] = useState<string>(initialComment);
  const [busy, setBusy] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = comment.trim();
    if (rating < 1 || rating > 5) {
      setError("Please select a rating between 1 and 5 stars.");
      return;
    }
    if (trimmed.length < 20) {
      setError("Review must be at least 20 characters long.");
      return;
    }
    if (trimmed.length > 1000) {
      setError("Review cannot exceed 1,000 characters.");
      return;
    }

    setBusy(true);
    try {
      await onSubmit({
        rating,
        title: title.trim() || undefined,
        comment: trimmed,
      });
      if (!onCancel) {
        setTitle("");
        setComment("");
        setRating(5);
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to save review.";
      setError(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3"
    >
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1.5">
          Overall Rating
        </label>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className="p-1 rounded-lg hover:bg-white"
              aria-label={`Rate ${star} stars`}
            >
              <Star
                className={`w-6 h-6 ${
                  star <= rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300"
                }`}
              />
            </button>
          ))}
          <span className="text-xs font-semibold text-slate-600 ml-2">
            {rating} / 5
          </span>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Review Title (Optional)
        </label>
        <input
          type="text"
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Summarize your experience"
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs font-bold text-slate-700">
            Written Review *
          </label>
          <span className="text-[11px] text-slate-400">
            {comment.trim().length}/1000 (min 20)
          </span>
        </div>
        <textarea
          rows={3}
          minLength={20}
          maxLength={1000}
          required
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share details of your trip or stay (at least 20 characters)..."
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        />
      </div>

      {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

      <div className="flex justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 bg-white"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={busy}
          className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold disabled:opacity-50 inline-flex items-center gap-1.5"
        >
          {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
