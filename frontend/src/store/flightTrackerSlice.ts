import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { FlightNotificationDto, FlightStatusDto } from "@/types";

const STORAGE_KEY = "mmt_tracked_flights";
const NOTIF_STORAGE_KEY = "mmt_guest_notifications";

const loadGuestTracked = (): string[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((s) => String(s).toUpperCase());
      }
    }
  } catch {
    // ignore
  }
  return [];
};

const saveGuestTracked = (numbers: string[]) => {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(numbers));
    } catch {
      // ignore
    }
  }
};

const loadGuestNotifications = (): FlightNotificationDto[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(NOTIF_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
};

const saveGuestNotifications = (list: FlightNotificationDto[]) => {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(list.slice(0, 50)));
    } catch {
      // ignore
    }
  }
};

interface FlightTrackerState {
  trackedNumbers: string[];
  statuses: Record<string, FlightStatusDto>;
  notifications: FlightNotificationDto[];
  browserAlertsEnabled: boolean;
  loading: boolean;
}

const initialState: FlightTrackerState = {
  trackedNumbers: loadGuestTracked(),
  statuses: {},
  notifications: loadGuestNotifications(),
  browserAlertsEnabled: false,
  loading: false,
};

const flightTrackerSlice = createSlice({
  name: "flightTracker",
  initialState,
  reducers: {
    addTrackedFlight: (state, action: PayloadAction<FlightStatusDto>) => {
      const fn = action.payload.flightNumber.toUpperCase();
      if (!state.trackedNumbers.includes(fn)) {
        state.trackedNumbers.push(fn);
        saveGuestTracked(state.trackedNumbers);
      }
      state.statuses[fn] = action.payload;
    },
    removeTrackedFlight: (state, action: PayloadAction<string>) => {
      const fn = action.payload.toUpperCase();
      state.trackedNumbers = state.trackedNumbers.filter((n) => n !== fn);
      delete state.statuses[fn];
      saveGuestTracked(state.trackedNumbers);
    },
    setTrackedFromServer: (state, action: PayloadAction<FlightStatusDto[]>) => {
      state.trackedNumbers = action.payload.map((f) => f.flightNumber.toUpperCase());
      action.payload.forEach((f) => {
        state.statuses[f.flightNumber.toUpperCase()] = f;
      });
      saveGuestTracked(state.trackedNumbers);
    },
    upsertFlightStatuses: (state, action: PayloadAction<FlightStatusDto[]>) => {
      action.payload.forEach((f) => {
        state.statuses[f.flightNumber.toUpperCase()] = f;
      });
      state.loading = false;
    },
    upsertSingleStatus: (state, action: PayloadAction<FlightStatusDto>) => {
      state.statuses[action.payload.flightNumber.toUpperCase()] = action.payload;
    },
    addNotification: (state, action: PayloadAction<FlightNotificationDto>) => {
      const incoming = action.payload;
      if (!state.notifications.some((n) => String(n.id) === String(incoming.id))) {
        state.notifications = [incoming, ...state.notifications].slice(0, 50);
        saveGuestNotifications(state.notifications);
      }
    },
    setNotificationsFromServer: (state, action: PayloadAction<FlightNotificationDto[]>) => {
      state.notifications = action.payload;
    },
    markNotificationReadLocal: (state, action: PayloadAction<string>) => {
      const target = state.notifications.find((n) => String(n.id) === String(action.payload));
      if (target) {
        target.read = true;
        saveGuestNotifications(state.notifications);
      }
    },
    markAllNotificationsReadLocal: (state) => {
      state.notifications.forEach((n) => {
        n.read = true;
      });
      saveGuestNotifications(state.notifications);
    },
    clearNotificationsLocal: (state) => {
      state.notifications = [];
      saveGuestNotifications([]);
    },
    setBrowserAlertsEnabled: (state, action: PayloadAction<boolean>) => {
      state.browserAlertsEnabled = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    resetTrackerOnLogout: (state) => {
      state.trackedNumbers = loadGuestTracked();
      state.notifications = loadGuestNotifications();
      state.statuses = {};
    },
  },
});

export const {
  addTrackedFlight,
  removeTrackedFlight,
  setTrackedFromServer,
  upsertFlightStatuses,
  upsertSingleStatus,
  addNotification,
  setNotificationsFromServer,
  markNotificationReadLocal,
  markAllNotificationsReadLocal,
  clearNotificationsLocal,
  setBrowserAlertsEnabled,
  setLoading,
  resetTrackerOnLogout,
} = flightTrackerSlice.actions;

export default flightTrackerSlice.reducer;
