import api from "./api";
import {
  HotelCouponDto,
  HotelDetailsDto,
  HotelSearchResultDto,
  RoomPreferenceDto,
  RoomTypeDto,
} from "@/types";

export async function fetchHotelDestinations(): Promise<string[]> {
  const res = await api.get<string[]>("/api/hotels/destinations");
  return res.data;
}

export async function searchHotels(params: {
  destination?: string;
  checkIn: string;
  checkOut: string;
  rooms: number;
  adults: number;
  children: number;
  minPrice?: number;
  maxPrice?: number;
  propertyType?: string;
  starRating?: number;
  minRating?: number;
  amenities?: string[];
  freeCancellation?: boolean;
  breakfastIncluded?: boolean;
  sortBy?: string;
}): Promise<HotelSearchResultDto[]> {
  const res = await api.get<HotelSearchResultDto[]>("/api/hotels/search", {
    params: {
      ...params,
      amenities:
        params.amenities && params.amenities.length > 0
          ? params.amenities.join(",")
          : undefined,
    },
  });
  return res.data;
}

export async function fetchHotelDetails(
  hotelId: number,
  params: {
    checkIn: string;
    checkOut: string;
    rooms: number;
    adults: number;
    children: number;
  }
): Promise<HotelDetailsDto> {
  const res = await api.get<HotelDetailsDto>(`/api/hotels/${hotelId}`, {
    params,
  });
  return res.data;
}

export async function fetchHotelRooms(
  hotelId: number,
  params: { checkIn: string; checkOut: string; rooms: number }
): Promise<RoomTypeDto[]> {
  const res = await api.get<RoomTypeDto[]>(`/api/hotels/${hotelId}/rooms`, {
    params,
  });
  return res.data;
}

export async function fetchHotelCoupons(): Promise<HotelCouponDto[]> {
  const res = await api.get<HotelCouponDto[]>("/api/hotels/coupons");
  return res.data;
}

export async function validateHotelCoupon(payload: {
  code: string;
  hotelId: number;
  roomTypeId: number;
  checkIn: string;
  checkOut: string;
  roomCount: number;
}): Promise<{
  valid: boolean;
  code: string;
  message: string;
  discountAmount: number;
}> {
  const res = await api.post("/api/hotels/coupons/validate", payload);
  return res.data;
}

export async function checkRoomAvailability(
  roomTypeId: number,
  params: { checkIn: string; checkOut: string; rooms: number }
): Promise<{
  roomTypeId: number;
  available: boolean;
  minAvailableRooms: number;
  message: string;
}> {
  const res = await api.get(`/api/hotels/rooms/${roomTypeId}/availability`, {
    params,
  });
  return res.data;
}

export async function fetchRoomPreferences(): Promise<RoomPreferenceDto> {
  const res = await api.get<RoomPreferenceDto>("/api/hotels/preferences");
  return res.data;
}

export async function saveRoomPreferences(
  payload: RoomPreferenceDto
): Promise<RoomPreferenceDto> {
  const res = await api.put<RoomPreferenceDto>(
    "/api/hotels/preferences",
    payload
  );
  return res.data;
}
