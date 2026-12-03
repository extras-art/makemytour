import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { UserDto } from "@/types";

interface AuthState {
  user: UserDto | null;
  token: string | null;
  authModalOpen: boolean;
  hydrated: boolean;
}

const initialState: AuthState = {
  user: null,
  token: null,
  authModalOpen: false,
  hydrated: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    hydrateAuth: (
      state,
      action: PayloadAction<{ user: UserDto | null; token: string | null }>
    ) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.hydrated = true;
    },
    setCredentials: (state, action: PayloadAction<{ user: UserDto; token: string }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.authModalOpen = false;
      state.hydrated = true;
      if (typeof window !== "undefined") {
        localStorage.setItem("mmt_token", action.payload.token);
        localStorage.setItem("mmt_user", JSON.stringify(action.payload.user));
      }
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      if (typeof window !== "undefined") {
        localStorage.removeItem("mmt_token");
        localStorage.removeItem("mmt_user");
      }
    },
    setAuthModalOpen: (state, action: PayloadAction<boolean>) => {
      state.authModalOpen = action.payload;
    },
  },
});

export const { hydrateAuth, setCredentials, logout, setAuthModalOpen } = authSlice.actions;
export default authSlice.reducer;
