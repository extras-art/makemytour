"use client";

import React, { useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "./store";
import { hydrateAuth, logout } from "./authSlice";
import { fetchCurrentUser } from "@/services/authService";

function AuthHydrator({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("mmt_token");
    const rawUser = localStorage.getItem("mmt_user");
    let parsedUser = null;
    try {
      parsedUser = rawUser ? JSON.parse(rawUser) : null;
    } catch {
      parsedUser = null;
    }

    if (token && parsedUser) {
      store.dispatch(hydrateAuth({ user: parsedUser, token }));
      fetchCurrentUser()
        .then((freshUser) => {
          store.dispatch(hydrateAuth({ user: freshUser, token }));
          localStorage.setItem("mmt_user", JSON.stringify(freshUser));
        })
        .catch((err) => {
          if (err?.response?.status === 401 || err?.response?.status === 403) {
            store.dispatch(logout());
          }
        });
    } else {
      store.dispatch(hydrateAuth({ user: null, token: null }));
    }
  }, []);

  return <>{children}</>;
}

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AuthHydrator>{children}</AuthHydrator>
    </Provider>
  );
}
