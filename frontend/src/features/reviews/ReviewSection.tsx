"use client";

import React, { useCallback, useEffect, useState } from "react";
import { MessageSquarePlus, Loader2, AlertCircle } from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { ReviewDto, ReviewListResponseDto } from "@/types";
import {
  addReviewReplyApi,
  createReviewApi,
  deleteReviewApi,
  deleteReviewReplyApi,
  fetchTargetReviews,
  markReviewHelpfulApi,
  reportReviewApi,
  unmarkReviewHelpfulApi,
  updateReviewApi,
  updateReviewReplyApi,
} from "@/services/reviewService";
import ReviewRatingSummary from "./ReviewRatingSummary";
import ReviewForm from "./ReviewForm";
import ReviewCard from "./ReviewCard";

interface ReviewSectionProps {
  targetType: "FLIGHT" | "HOTEL";
  targetId: number;
}

export default function ReviewSection({
  targetType,
  targetId,
}: ReviewSectionProps) {
  const { user, token } = useSelector((s: RootState) => s.auth);
  const isAuthenticated = Boolean(user && token);

  const [data, setData] = useState<ReviewListResponseDto | null>(null);
  const [ratingFilter, setRatingFilter] = useState<number | undefined>(
    undefined
  );
  const [sort, setSort] = useState<string>("newest");
  const [page, setPage] = useState<number>(0);
  const [showWriteForm, setShowWriteForm] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    if (!targetId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchTargetReviews(targetType, targetId, {
        rating: ratingFilter,
        sort,
        page,
        size: 10,
      });
      setData(res);
    } catch {
      setError("Unable to load reviews right now.");
    } finally {
      setLoading(false);
    }
  }, [targetType, targetId, ratingFilter, sort, page]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleCreate = async (payload: {
    rating: number;
    title?: string;
    comment: string;
  }) => {
    await createReviewApi({
      targetType,
      targetId,
      ...payload,
    });
    setShowWriteForm(false);
    setPage(0);
    await loadReviews();
  };

  const handleToggleHelpful = async (review: ReviewDto) => {
    if (review.votedHelpfulByMe) {
      await unmarkReviewHelpfulApi(review.id);
    } else {
      await markReviewHelpfulApi(review.id);
    }
    await loadReviews();
  };

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Traveller Reviews & Ratings
          </h2>
          <p className="text-xs text-slate-500">
            Verified bookings show a badge; seeded demonstration reviews are
            excluded from verified status.
          </p>
        </div>

        {data?.canUserReview && (
          <button
            type="button"
            onClick={() => setShowWriteForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
          >
            <MessageSquarePlus className="w-4 h-4" />
            {showWriteForm ? "Close Form" : "Write a Review"}
          </button>
        )}
      </div>

      {data && !data.canUserReview && data.eligibilityMessage && (
        <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2">
          {data.eligibilityMessage}
        </p>
      )}

      {showWriteForm && (
        <ReviewForm
          onSubmit={handleCreate}
          onCancel={() => setShowWriteForm(false)}
        />
      )}

      {data?.summary && (
        <ReviewRatingSummary
          summary={data.summary}
          activeRatingFilter={ratingFilter}
          onFilterRating={(r) => {
            setPage(0);
            setRatingFilter(r);
          }}
        />
      )}

      {/* Sort & Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={ratingFilter ?? ""}
            onChange={(e) => {
              setPage(0);
              setRatingFilter(
                e.target.value ? Number(e.target.value) : undefined
              );
            }}
            className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            <option value="">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>

          <select
            value={sort}
            onChange={(e) => {
              setPage(0);
              setSort(e.target.value);
            }}
            className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            <option value="newest">Sort: Newest</option>
            <option value="helpful">Sort: Most Helpful</option>
            <option value="highest">Sort: Highest Rated</option>
            <option value="lowest">Sort: Lowest Rated</option>
          </select>
        </div>

        {data && (
          <span className="text-xs text-slate-500">
            Showing {data.content.length} of {data.totalElements}
          </span>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-10 text-center text-slate-500 text-sm flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
          Loading reviews...
        </div>
      ) : !data || data.content.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
          No reviews match the selected filter yet.
        </div>
      ) : (
        <div className="space-y-3">
          {data.content.map((rev) => (
            <ReviewCard
              key={rev.id}
              review={rev}
              isAuthenticated={isAuthenticated}
              onUpdateReview={async (id, payload) => {
                await updateReviewApi(id, payload);
                await loadReviews();
              }}
              onDeleteReview={async (id) => {
                await deleteReviewApi(id);
                await loadReviews();
              }}
              onToggleHelpful={handleToggleHelpful}
              onAddReply={async (id, text) => {
                await addReviewReplyApi(id, text);
                await loadReviews();
              }}
              onUpdateReply={async (id, replyId, text) => {
                await updateReviewReplyApi(id, replyId, text);
                await loadReviews();
              }}
              onDeleteReply={async (id, replyId) => {
                await deleteReviewReplyApi(id, replyId);
                await loadReviews();
              }}
              onReportReview={async (id, payload) => {
                await reportReviewApi(id, payload);
              }}
            />
          ))}

          {data.totalPages > 1 && (
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page + 1 >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
