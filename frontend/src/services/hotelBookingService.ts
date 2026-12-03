import api from "./api";
import {
  HotelBookingResponseDto,
  HotelFareSummaryDto,
  HotelGuestInput,
  HotelInvoiceDto,
} from "@/types";

export async function previewHotelBooking(payload: {
  hotelId: number;
  roomTypeId: number;
  checkIn: string;
  checkOut: string;
  roomCount: number;
  adultCount: number;
  childCount: number;
  couponCode?: string | null;
}): Promise<HotelFareSummaryDto> {
  const res = await api.post<HotelFareSummaryDto>(
    "/api/hotel-bookings/preview",
    payload
  );
  return res.data;
}

export async function createHotelBookingApi(payload: {
  hotelId: number;
  roomTypeId: number;
  checkIn: string;
  checkOut: string;
  roomCount: number;
  adultCount: number;
  childCount: number;
  couponCode?: string | null;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  specialRequests?: string;
  upgradedFromRoomName?: string;
  preferenceSnapshot?: string;
  guests: HotelGuestInput[];
}): Promise<HotelBookingResponseDto> {
  const res = await api.post<HotelBookingResponseDto>(
    "/api/hotel-bookings",
    payload
  );
  return res.data;
}

export async function simulateHotelPaymentApi(
  bookingId: number,
  payload: { paymentMethod: string; outcome: string }
): Promise<HotelBookingResponseDto> {
  const res = await api.post<HotelBookingResponseDto>(
    `/api/hotel-bookings/${bookingId}/payment/simulate`,
    payload
  );
  return res.data;
}

export async function fetchHotelBooking(
  bookingId: number
): Promise<HotelBookingResponseDto> {
  const res = await api.get<HotelBookingResponseDto>(
    `/api/hotel-bookings/${bookingId}`
  );
  return res.data;
}

export async function fetchHotelInvoice(
  bookingId: number
): Promise<HotelInvoiceDto> {
  const res = await api.get<HotelInvoiceDto>(
    `/api/hotel-bookings/${bookingId}/invoice`
  );
  return res.data;
}

export async function fetchMyHotelBookings(): Promise<
  HotelBookingResponseDto[]
> {
  const res = await api.get<HotelBookingResponseDto[]>(
    "/api/hotel-bookings/my"
  );
  return res.data;
}
