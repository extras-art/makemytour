import api from "./api";
import {
  AdminRefundSummaryDto,
  BookingResponseDto,
  CancellationPreviewDto,
  CancellationResponseDto,
  PageResponse,
  RefundAuditLogDto,
  RefundDto,
  RefundPolicyDto,
  RefundPolicyTierDto,
  RefundStatus,
} from "@/types";

export const CANCELLATION_REASONS = [
  { value: "CHANGE_IN_TRAVEL_PLANS", label: "Change in travel plans" },
  { value: "FLIGHT_SCHEDULE_NOT_SUITABLE", label: "Flight schedule no longer suitable" },
  { value: "INCORRECT_DATE_OR_DESTINATION", label: "Booked incorrect date or destination" },
  { value: "FOUND_BETTER_ALTERNATIVE", label: "Found a better alternative" },
  { value: "PERSONAL_OR_FAMILY_EMERGENCY", label: "Personal or family emergency" },
  { value: "MEDICAL_REASONS", label: "Medical reasons" },
  { value: "DUPLICATE_BOOKING", label: "Duplicate booking" },
  { value: "OTHER", label: "Other" },
] as const;

export async function fetchMyBookings(): Promise<BookingResponseDto[]> {
  const res = await api.get<BookingResponseDto[]>("/api/bookings/my");
  return res.data;
}

export async function previewCancellation(
  bookingId: number,
  passengerIds?: number[]
): Promise<CancellationPreviewDto> {
  const res = await api.post<CancellationPreviewDto>(
    `/api/bookings/${bookingId}/cancel/preview`,
    { passengerIds: passengerIds && passengerIds.length > 0 ? passengerIds : null }
  );
  return res.data;
}

export async function cancelBooking(
  bookingId: number,
  payload: { reason: string; comments?: string; passengerIds?: number[] }
): Promise<CancellationResponseDto> {
  const res = await api.post<CancellationResponseDto>(
    `/api/bookings/${bookingId}/cancel`,
    {
      reason: payload.reason,
      comments: payload.comments || null,
      passengerIds:
        payload.passengerIds && payload.passengerIds.length > 0
          ? payload.passengerIds
          : null,
    }
  );
  return res.data;
}

export async function fetchBookingCancellations(
  bookingId: number
): Promise<CancellationResponseDto[]> {
  const res = await api.get<CancellationResponseDto[]>(
    `/api/bookings/${bookingId}/cancellations`
  );
  return res.data;
}

export async function fetchMyRefunds(): Promise<RefundDto[]> {
  const res = await api.get<RefundDto[]>("/api/refunds/my");
  return res.data;
}

export async function fetchRefundById(refundId: number): Promise<RefundDto> {
  const res = await api.get<RefundDto>(`/api/refunds/${refundId}`);
  return res.data;
}

export async function fetchAdminRefunds(params: {
  status?: RefundStatus | "";
  fromDate?: string;
  toDate?: string;
  query?: string;
  page?: number;
  size?: number;
}): Promise<PageResponse<RefundDto>> {
  const res = await api.get<PageResponse<RefundDto>>("/api/admin/refunds", {
    params: {
      status: params.status || undefined,
      fromDate: params.fromDate || undefined,
      toDate: params.toDate || undefined,
      query: params.query || undefined,
      page: params.page ?? 0,
      size: params.size ?? 10,
    },
  });
  return res.data;
}

export async function fetchAdminRefundSummary(): Promise<AdminRefundSummaryDto> {
  const res = await api.get<AdminRefundSummaryDto>("/api/admin/refunds/summary");
  return res.data;
}

export async function fetchAdminRefundDetail(refundId: number): Promise<RefundDto> {
  const res = await api.get<RefundDto>(`/api/admin/refunds/${refundId}`);
  return res.data;
}

export async function fetchAdminRefundHistory(
  refundId: number
): Promise<RefundAuditLogDto[]> {
  const res = await api.get<RefundAuditLogDto[]>(
    `/api/admin/refunds/${refundId}/history`
  );
  return res.data;
}

export async function processAdminRefund(
  refundId: number,
  payload?: { simulateFailure?: boolean; failureReason?: string }
): Promise<RefundDto> {
  const res = await api.post<RefundDto>(
    `/api/admin/refunds/${refundId}/process`,
    payload || {}
  );
  return res.data;
}

export async function retryAdminRefund(
  refundId: number,
  payload?: { simulateFailure?: boolean; failureReason?: string }
): Promise<RefundDto> {
  const res = await api.post<RefundDto>(
    `/api/admin/refunds/${refundId}/retry`,
    payload || {}
  );
  return res.data;
}

export async function fetchRefundPolicies(): Promise<RefundPolicyDto[]> {
  const res = await api.get<RefundPolicyDto[]>("/api/admin/refund-policies");
  return res.data;
}

export async function createRefundPolicy(payload: {
  policyName: string;
  tiers: RefundPolicyTierDto[];
  activateImmediately: boolean;
}): Promise<RefundPolicyDto> {
  const res = await api.post<RefundPolicyDto>(
    "/api/admin/refund-policies",
    payload
  );
  return res.data;
}

export async function activateRefundPolicy(
  policyId: number
): Promise<RefundPolicyDto> {
  const res = await api.put<RefundPolicyDto>(
    `/api/admin/refund-policies/${policyId}/activate`
  );
  return res.data;
}
