import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import flightTrackerReducer from "./flightTrackerSlice";
import bookingReducer from "./bookingSlice";
import hotelBookingReducer from "./hotelBookingSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    flightTracker: flightTrackerReducer,
    booking: bookingReducer,
    hotelBooking: hotelBookingReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
