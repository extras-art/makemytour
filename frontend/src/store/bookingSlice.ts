import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { PassengerInput } from "@/types";

interface BookingDraftState {
  flightId: number | null;
  cabinClass: string;
  passengerCount: number;
  lockCode: string | null;
  couponCode: string | null;
  contactEmail: string;
  contactPhone: string;
  passengers: PassengerInput[];
}

const initialState: BookingDraftState = {
  flightId: null,
  cabinClass: "ECONOMY",
  passengerCount: 1,
  lockCode: null,
  couponCode: null,
  contactEmail: "",
  contactPhone: "",
  passengers: [{ fullName: "", age: 28, gender: "MALE" }],
};

const bookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {
    setBookingSelection: (
      state,
      action: PayloadAction<{
        flightId: number;
        cabinClass: string;
        passengerCount: number;
        lockCode?: string | null;
      }>
    ) => {
      const changedFlight = state.flightId !== action.payload.flightId;
      state.flightId = action.payload.flightId;
      state.cabinClass = action.payload.cabinClass;
      state.passengerCount = action.payload.passengerCount;
      if (action.payload.lockCode !== undefined) {
        state.lockCode = action.payload.lockCode;
      } else if (changedFlight) {
        state.lockCode = null;
      }

      if (state.passengers.length !== action.payload.passengerCount) {
        const next: PassengerInput[] = [];
        for (let i = 0; i < action.payload.passengerCount; i++) {
          next.push(
            state.passengers[i] || { fullName: "", age: 28, gender: "MALE" }
          );
        }
        state.passengers = next;
      }
    },
    setLockCode: (state, action: PayloadAction<string | null>) => {
      state.lockCode = action.payload;
    },
    setCouponCode: (state, action: PayloadAction<string | null>) => {
      state.couponCode = action.payload;
    },
    setPassengerDetails: (
      state,
      action: PayloadAction<{
        contactEmail: string;
        contactPhone: string;
        passengers: PassengerInput[];
      }>
    ) => {
      state.contactEmail = action.payload.contactEmail;
      state.contactPhone = action.payload.contactPhone;
      state.passengers = action.payload.passengers;
    },
    assignPassengerSeat: (
      state,
      action: PayloadAction<{
        passengerIndex: number;
        seatId: number | null;
        seatNumber: string | null;
        seatCategory: string | null;
        seatCharge: number;
      }>
    ) => {
      const p = state.passengers[action.payload.passengerIndex];
      if (p) {
        p.seatId = action.payload.seatId;
        p.seatNumber = action.payload.seatNumber;
        p.seatCategory = action.payload.seatCategory;
        p.seatCharge = action.payload.seatCharge;
      }
    },
    clearAllPassengerSeats: (state) => {
      state.passengers.forEach((p) => {
        p.seatId = null;
        p.seatNumber = null;
        p.seatCategory = null;
        p.seatCharge = 0;
      });
    },
    clearBookingDraft: () => initialState,
  },
});

export const {
  setBookingSelection,
  setLockCode,
  setCouponCode,
  setPassengerDetails,
  assignPassengerSeat,
  clearAllPassengerSeats,
  clearBookingDraft,
} = bookingSlice.actions;

export default bookingSlice.reducer;
