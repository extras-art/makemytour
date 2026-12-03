import api from "./api";
import {
  BookingResponseDto,
  CouponDto,
  FareSummaryDto,
  InvoiceDto,
  PassengerInput,
} from "@/types";

export const fetchActiveCoupons = async (): Promise<CouponDto[]> => {
  const res = await api.get<CouponDto[]>("/api/bookings/coupons");
  return res.data;
};

export const previewBookingFare = async (payload: {
  flightId: number;
  cabinClass: string;
  passengerCount: number;
  lockCode?: string | null;
  couponCode?: string | null;
  seatIds?: number[];
}): Promise<FareSummaryDto> => {
  const res = await api.post<FareSummaryDto>("/api/bookings/preview", payload);
  return res.data;
};

export const createBookingApi = async (payload: {
  flightId: number;
  cabinClass: string;
  lockCode?: string | null;
  couponCode?: string | null;
  contactEmail: string;
  contactPhone: string;
  passengers: PassengerInput[];
}): Promise<BookingResponseDto> => {
  const res = await api.post<BookingResponseDto>("/api/bookings", payload);
  return res.data;
};

export const simulateBookingPaymentApi = async (
  bookingId: number,
  payload: { paymentMethod: "UPI" | "CARD" | "NET_BANKING"; outcome: "SUCCESS" | "FAILED" | "CANCELLED" }
): Promise<BookingResponseDto> => {
  const res = await api.post<BookingResponseDto>(`/api/bookings/${bookingId}/payment/simulate`, payload);
  return res.data;
};

export const fetchBookingById = async (bookingId: number): Promise<BookingResponseDto> => {
  const res = await api.get<BookingResponseDto>(`/api/bookings/${bookingId}`);
  return res.data;
};

export const fetchBookingInvoice = async (bookingId: number): Promise<InvoiceDto> => {
  const res = await api.get<InvoiceDto>(`/api/bookings/${bookingId}/invoice`);
  return res.data;
};
