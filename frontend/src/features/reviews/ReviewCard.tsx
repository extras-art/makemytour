"use client";

import React, { useState } from "react";
import {
  Star,
  ThumbsUp,
  MessageSquare,
  Flag,
  CheckCircle2,
  Pencil,
  Trash2,
} from "lucide-react";
import { ReviewDto } from "@/types";
import ReviewReply from "./ReviewReply";
import ReviewForm from "./ReviewForm";
import ReviewReportModal from "./ReviewReportModal";

interface ReviewCardProps {
  review: ReviewDto;
  isAuthenticated: boolean;
  onUpdateReview: (
    reviewId: number,
    payload: { rating: number; title?: string; comment: string }
  ) => Promise<void>;
  onDeleteReview: (reviewId: number) => Promise<void>;
  onToggleHelpful: (review: ReviewDto) => Promise<void>;
  onAddReply: (reviewId: number, replyText: string) => Promise<void>;
  onUpdateReply: (
    reviewId: number,
    replyId: number,
    replyText: string
  ) => Promise<void>;
  onDeleteReply: (reviewId: number, replyId: number) => Promise<void>;
  onReportReview: (
    reviewId: number,
    payload: { reason: string; comments?: string }
  ) => Promise<void>;
}

export default function ReviewCard({
  review,
  isAuthenticated,
  onUpdateReview,
  onDeleteReview,
  onToggleHelpful,
  onAddReply,
  onUpdateReply,
  onDeleteReply,
  onReportReview,
}: ReviewCardProps) {
  const [editing, setEditing] = useState(false);
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replyBusy, setReplyBusy] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setReplyBusy(true);
    try {
      await onAddReply(review.id, replyText.trim());
      setReplyText("");
      setShowReplyBox(false);
    } finally {
      setReplyBusy(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold text-slate-900">
              {review.authorName}
            </span>
            {review.verifiedBooking && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                <CheckCircle2 className="w-3 h-3" />
                Verified Booking
              </span>
            )}
            <span className="text-xs text-slate-400">
              {review.createdAt?.slice(0, 10)}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`w-3.5 h-3.5 ${
                  s <= review.rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300"
                }`}
              />
            ))}
          </div>
        </div>

        {review.owner && !editing && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-blue-600"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDeleteReview(review.id)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-red-600"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        )}
      </div>

      {editing ? (
        <ReviewForm
          initialRating={review.rating}
          initialTitle={review.title || ""}
          initialComment={review.comment}
          submitLabel="Update Review"
          onCancel={() => setEditing(false)}
          onSubmit={async (payload) => {
            await onUpdateReview(review.id, payload);
            setEditing(false);
          }}
        />
      ) : (
        <div className="space-y-1">
          {review.title && (
            <h4 className="text-sm font-bold text-slate-900">{review.title}</h4>
          )}
          <p className="text-sm text-slate-700 leading-relaxed">
            {review.comment}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100 text-xs">
        <button
          type="button"
          disabled={!isAuthenticated || review.owner}
          onClick={() => onToggleHelpful(review)}
          title={
            !isAuthenticated
              ? "Sign in to mark helpful"
              : review.owner
              ? "Cannot vote on your own review"
              : "Helpful"
          }
          className={`inline-flex items-center gap-1.5 font-semibold transition-colors disabled:opacity-50 ${
            review.votedHelpfulByMe
              ? "text-blue-600"
              : "text-slate-600 hover:text-blue-600"
          }`}
        >
          <ThumbsUp className="w-3.5 h-3.5" />
          Helpful ({review.helpfulCount})
        </button>

        {isAuthenticated && (
          <button
            type="button"
            onClick={() => setShowReplyBox((v) => !v)}
            className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-blue-600"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Reply
          </button>
        )}

        {isAuthenticated && !review.owner && (
          <button
            type="button"
            onClick={() => setShowReportModal(true)}
            className="inline-flex items-center gap-1.5 font-semibold text-slate-500 hover:text-red-600 ml-auto"
          >
            <Flag className="w-3.5 h-3.5" />
            Report
          </button>
        )}
      </div>

      {feedback && (
        <p className="text-xs text-emerald-700 font-medium">{feedback}</p>
      )}

      {/* Replies (1-level) */}
      {review.replies && review.replies.length > 0 && (
        <div className="pl-4 border-l-2 border-slate-200 space-y-2">
          {review.replies.map((rep) => (
            <ReviewReply
              key={rep.id}
              reply={rep}
              onUpdate={(replyId, text) =>
                onUpdateReply(review.id, replyId, text)
              }
              onDelete={(replyId) => onDeleteReply(review.id, replyId)}
            />
          ))}
        </div>
      )}

      {showReplyBox && (
        <form onSubmit={handleReplySubmit} className="space-y-2 pt-1">
          <textarea
            rows={2}
            maxLength={500}
            required
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Write a reply (max 500 characters)..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowReplyBox(false)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={replyBusy || !replyText.trim()}
              className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold disabled:opacity-50"
            >
              Post Reply
            </button>
          </div>
        </form>
      )}

      {showReportModal && (
        <ReviewReportModal
          onClose={() => setShowReportModal(false)}
          onSubmit={async (payload) => {
            await onReportReview(review.id, payload);
            setFeedback("Thank you. This review has been reported for moderation.");
          }}
        />
      )}
    </div>
  );
}
