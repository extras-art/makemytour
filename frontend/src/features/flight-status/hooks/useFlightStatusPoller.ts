"use client";

import { useEffect, useRef, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import {
  addNotification,
  setLoading,
  setNotificationsFromServer,
  setTrackedFromServer,
  upsertFlightStatuses,
} from "@/store/flightTrackerSlice";
import {
  fetchBatchFlightStatuses,
  fetchNotifications,
  fetchTrackedFlights,
} from "@/services/flightStatusService";
import { FlightNotificationDto, FlightStatusDto } from "@/types";
import { formatDuration, formatTime } from "@/lib/formatters";

export function useFlightStatusPoller(intervalMs: number = 10000) {
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);
  const trackedNumbers = useSelector((s: RootState) => s.flightTracker.trackedNumbers);
  const statuses = useSelector((s: RootState) => s.flightTracker.statuses);
  const browserAlertsEnabled = useSelector((s: RootState) => s.flightTracker.browserAlertsEnabled);

  const prevRef = useRef<Record<string, FlightStatusDto>>({});
  const initialDoneRef = useRef(false);
  const inFlightRef = useRef(false);

  useEffect(() => {
    prevRef.current = statuses;
  }, [statuses]);

  // Sync account-persisted tracked flights & notifications when signed in
  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      try {
        const [tracked, notifs] = await Promise.all([
          fetchTrackedFlights(),
          fetchNotifications(),
        ]);
        if (!active) return;
        dispatch(setTrackedFromServer(tracked));
        dispatch(setNotificationsFromServer(notifs));
      } catch {
        // ignore transient errors
      }
    })();
    return () => {
      active = false;
    };
  }, [user, dispatch]);

  const fireBrowserNotification = useCallback(
    (n: FlightNotificationDto) => {
      if (!browserAlertsEnabled) return;
      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
        try {
          new Notification(n.title, { body: n.message, tag: String(n.id) });
        } catch {
          // ignore
        }
      }
    },
    [browserAlertsEnabled]
  );

  const poll = useCallback(
    async (isManual: boolean = false) => {
      if (!trackedNumbers.length || inFlightRef.current) return;
      inFlightRef.current = true;
      if (isManual || !initialDoneRef.current) {
        dispatch(setLoading(true));
      }

      try {
        const freshList = await fetchBatchFlightStatuses(trackedNumbers);
        const prevMap = prevRef.current;

        if (initialDoneRef.current && !user) {
          // Guest client-side diff notifications (deduplicated by flightNumber + eventVersion)
          for (const incoming of freshList) {
            const prev = prevMap[incoming.flightNumber.toUpperCase()];
            if (
              prev &&
              (prev.status !== incoming.status ||
                prev.delayMinutes !== incoming.delayMinutes ||
                prev.estimatedArrival !== incoming.estimatedArrival ||
                prev.revisedDeparture !== incoming.revisedDeparture)
            ) {
              const notif = buildGuestNotification(incoming);
              dispatch(addNotification(notif));
              fireBrowserNotification(notif);
            }
          }
        }

        dispatch(upsertFlightStatuses(freshList));
        initialDoneRef.current = true;

        if (user) {
          const serverNotifs = await fetchNotifications();
          dispatch(setNotificationsFromServer(serverNotifs));
        }
      } catch (err) {
        console.error("Flight status polling error:", err);
      } finally {
        inFlightRef.current = false;
        dispatch(setLoading(false));
      }
    },
    [trackedNumbers, user, dispatch, fireBrowserNotification]
  );

  const hasActiveFlights =
    trackedNumbers.length > 0 &&
    trackedNumbers.some((fn) => {
      const s = statuses[fn.toUpperCase()];
      return !s || (s.status !== "LANDED" && s.status !== "CANCELLED");
    });

  useEffect(() => {
    if (!trackedNumbers.length) return;
    poll();
    if (!hasActiveFlights) return;

    const timer = setInterval(() => {
      poll();
    }, intervalMs);
    return () => clearInterval(timer);
  }, [trackedNumbers, hasActiveFlights, intervalMs, poll]);

  return {
    refetch: () => poll(true),
    isPollingActive: hasActiveFlights,
  };
}

function buildGuestNotification(f: FlightStatusDto): FlightNotificationDto {
  let title = `Flight ${f.flightNumber} updated`;
  let message = `Flight ${f.flightNumber} is now ${f.statusDisplay}.`;

  if (f.status === "DELAYED") {
    title = `Flight ${f.flightNumber} delayed`;
    message = `Your flight ${f.flightNumber} from ${f.originCity} to ${f.destinationCity} is delayed by ${formatDuration(
      f.delayMinutes
    )}${f.delayReason ? ` due to ${f.delayReason}` : "."}`;
  } else if (f.status === "BOARDING") {
    title = `Boarding started for ${f.flightNumber}`;
    message = `Boarding is now in progress at ${f.gate} (${f.terminal}).`;
  } else if (f.status === "CANCELLED") {
    title = `Flight ${f.flightNumber} cancelled`;
    message = `Your flight ${f.flightNumber} has been cancelled.${
      f.cancellationReason ? ` Reason: ${f.cancellationReason}` : ""
    }`;
  } else if (f.status === "LANDED") {
    title = `Flight ${f.flightNumber} landed`;
    message = `Your flight ${f.flightNumber} has landed at ${f.destinationCity}.`;
  } else if (f.status === "IN_AIR") {
    title = `Flight ${f.flightNumber} ETA updated`;
    message = `Estimated arrival for ${f.flightNumber} is ${formatTime(f.estimatedArrival)}.`;
  }

  return {
    id: `${f.flightNumber}-v${f.eventVersion}`,
    flightNumber: f.flightNumber,
    title,
    message,
    status: f.status,
    read: false,
    createdAt: new Date().toISOString(),
  };
}
