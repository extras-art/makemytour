import api from "./api";
import {
  PageResponse,
  ReviewDto,
  ReviewListResponseDto,
  ReviewReplyDto,
  ReviewReportDto,
} from "@/types";

export const REPORT_REASONS = [
  { value: "INAPPROPRIATE_CONTENT", label: "Inappropriate content" },
  { value: "SPAM", label: "Spam" },
  { value: "FAKE_OR_MISLEADING", label: "Fake or misleading review" },
  { value: "OFFENSIVE_LANGUAGE", label: "Offensive language" },
  { value: "OTHER", label: "Other" },
] as const;

export async function fetchTargetReviews(
  targetType: "FLIGHT" | "HOTEL",
  targetId: number,
  params: { rating?: number; sort?: string; page?: number; size?: number }
): Promise<ReviewListResponseDto> {
  const path =
    targetType === "FLIGHT"
      ? `/api/reviews/flights/${targetId}`
      : `/api/reviews/hotels/${targetId}`;
  const res = await api.get<ReviewListResponseDto>(path, { params });
  return res.data;
}

export async function createReviewApi(payload: {
  targetType: "FLIGHT" | "HOTEL";
  targetId: number;
  bookingId?: number;
  rating: number;
  title?: string;
  comment: string;
}): Promise<ReviewDto> {
  const res = await api.post<ReviewDto>("/api/reviews", payload);
  return res.data;
}

export async function updateReviewApi(
  reviewId: number,
  payload: { rating: number; title?: string; comment: string }
): Promise<ReviewDto> {
  const res = await api.put<ReviewDto>(`/api/reviews/${reviewId}`, payload);
  return res.data;
}

export async function deleteReviewApi(reviewId: number): Promise<void> {
  await api.delete(`/api/reviews/${reviewId}`);
}

export async function addReviewReplyApi(
  reviewId: number,
  replyText: string
): Promise<ReviewReplyDto> {
  const res = await api.post<ReviewReplyDto>(
    `/api/reviews/${reviewId}/replies`,
    { replyText }
  );
  return res.data;
}

export async function updateReviewReplyApi(
  reviewId: number,
  replyId: number,
  replyText: string
): Promise<ReviewReplyDto> {
  const res = await api.put<ReviewReplyDto>(
    `/api/reviews/${reviewId}/replies/${replyId}`,
    { replyText }
  );
  return res.data;
}

export async function deleteReviewReplyApi(
  reviewId: number,
  replyId: number
): Promise<void> {
  await api.delete(`/api/reviews/${reviewId}/replies/${replyId}`);
}

export async function markReviewHelpfulApi(
  reviewId: number
): Promise<ReviewDto> {
  const res = await api.post<ReviewDto>(`/api/reviews/${reviewId}/helpful`);
  return res.data;
}

export async function unmarkReviewHelpfulApi(
  reviewId: number
): Promise<ReviewDto> {
  const res = await api.delete<ReviewDto>(`/api/reviews/${reviewId}/helpful`);
  return res.data;
}

export async function reportReviewApi(
  reviewId: number,
  payload: { reason: string; comments?: string }
): Promise<void> {
  await api.post(`/api/reviews/${reviewId}/report`, payload);
}

export async function fetchAdminReviews(params: {
  status?: string;
  page?: number;
  size?: number;
}): Promise<PageResponse<ReviewDto>> {
  const res = await api.get<PageResponse<ReviewDto>>("/api/admin/reviews", {
    params,
  });
  return res.data;
}

export async function hideAdminReview(reviewId: number): Promise<ReviewDto> {
  const res = await api.post<ReviewDto>(
    `/api/admin/reviews/${reviewId}/hide`
  );
  return res.data;
}

export async function restoreAdminReview(reviewId: number): Promise<ReviewDto> {
  const res = await api.post<ReviewDto>(
    `/api/admin/reviews/${reviewId}/restore`
  );
  return res.data;
}

export async function removeAdminReview(reviewId: number): Promise<void> {
  await api.delete(`/api/admin/reviews/${reviewId}`);
}

export async function fetchAdminReviewReports(
  reviewId: number
): Promise<ReviewReportDto[]> {
  const res = await api.get<ReviewReportDto[]>(
    `/api/admin/reviews/${reviewId}/reports`
  );
  return res.data;
}
