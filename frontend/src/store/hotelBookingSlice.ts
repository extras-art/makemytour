import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { HotelGuestInput } from "@/types";

export interface HotelBookingDraft {
  hotelId: number | null;
  hotelName: string;
  roomTypeId: number | null;
  roomName: string;
  roomCategory: string;
  upgradedFromRoomName: string | null;
  preferenceSnapshot: string | null;
  checkIn: string;
  checkOut: string;
  roomCount: number;
  adultCount: number;
  childCount: number;
  couponCode: string | null;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  specialRequests: string;
  guests: HotelGuestInput[];
}

const initialState: HotelBookingDraft = {
  hotelId: null,
  hotelName: "",
  roomTypeId: null,
  roomName: "",
  roomCategory: "",
  upgradedFromRoomName: null,
  preferenceSnapshot: null,
  checkIn: "",
  checkOut: "",
  roomCount: 1,
  adultCount: 2,
  childCount: 0,
  couponCode: null,
  contactName: "",
  contactEmail: "",
  contactPhone: "",
  specialRequests: "",
  guests: [],
};

const hotelBookingSlice = createSlice({
  name: "hotelBooking",
  initialState,
  reducers: {
    setHotelSelection: (
      state,
      action: PayloadAction<{
        hotelId: number;
        hotelName: string;
        roomTypeId: number;
        roomName: string;
        roomCategory?: string;
        upgradedFromRoomName?: string | null;
        preferenceSnapshot?: string | null;
        checkIn: string;
        checkOut: string;
        roomCount: number;
        adultCount: number;
        childCount: number;
      }>
    ) => {
      state.hotelId = action.payload.hotelId;
      state.hotelName = action.payload.hotelName;
      state.roomTypeId = action.payload.roomTypeId;
      state.roomName = action.payload.roomName;
      state.roomCategory = action.payload.roomCategory || "";
      state.upgradedFromRoomName = action.payload.upgradedFromRoomName || null;
      state.preferenceSnapshot = action.payload.preferenceSnapshot || null;
      state.checkIn = action.payload.checkIn;
      state.checkOut = action.payload.checkOut;
      state.roomCount = action.payload.roomCount;
      state.adultCount = action.payload.adultCount;
      state.childCount = action.payload.childCount;
    },
    setHotelGuestDetails: (
      state,
      action: PayloadAction<{
        contactName: string;
        contactEmail: string;
        contactPhone: string;
        specialRequests: string;
        guests: HotelGuestInput[];
      }>
    ) => {
      state.contactName = action.payload.contactName;
      state.contactEmail = action.payload.contactEmail;
      state.contactPhone = action.payload.contactPhone;
      state.specialRequests = action.payload.specialRequests;
      state.guests = action.payload.guests;
    },
    setHotelCouponCode: (state, action: PayloadAction<string | null>) => {
      state.couponCode = action.payload;
    },
    resetHotelBookingDraft: () => initialState,
  },
});

export const {
  setHotelSelection,
  setHotelGuestDetails,
  setHotelCouponCode,
  resetHotelBookingDraft,
} = hotelBookingSlice.actions;

export default hotelBookingSlice.reducer;
