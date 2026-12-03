import api from "./api";
import { FlightNotificationDto, FlightStatusDto, FlightStatusEnum } from "@/types";

export const searchFlightByNumber = async (flightNumber: string): Promise<FlightStatusDto> => {
  const res = await api.get<FlightStatusDto>("/api/flight-status/search", {
    params: { flightNumber: flightNumber.trim() },
  });
  return res.data;
};

export const fetchAllFlights = async (): Promise<FlightStatusDto[]> => {
  const res = await api.get<FlightStatusDto[]>("/api/flight-status/all");
  return res.data;
};

export const fetchBatchFlightStatuses = async (
  flightNumbers: string[]
): Promise<FlightStatusDto[]> => {
  if (!flightNumbers.length) return [];
  const res = await api.post<FlightStatusDto[]>("/api/flight-status/batch", { flightNumbers });
  return res.data;
};

export const fetchTrackedFlights = async (): Promise<FlightStatusDto[]> => {
  const res = await api.get<FlightStatusDto[]>("/api/flight-status/tracked");
  return res.data;
};

export const trackFlightApi = async (flightNumber: string): Promise<FlightStatusDto> => {
  const res = await api.post<FlightStatusDto>(`/api/flight-status/tracked/${encodeURIComponent(flightNumber)}`);
  return res.data;
};

export const untrackFlightApi = async (flightNumber: string): Promise<void> => {
  await api.delete(`/api/flight-status/tracked/${encodeURIComponent(flightNumber)}`);
};

export const fetchNotifications = async (): Promise<FlightNotificationDto[]> => {
  const res = await api.get<FlightNotificationDto[]>("/api/flight-status/notifications");
  return res.data;
};

export const markNotificationReadApi = async (id: string): Promise<FlightNotificationDto> => {
  const res = await api.patch<FlightNotificationDto>(`/api/flight-status/notifications/${id}/read`);
  return res.data;
};

export const markAllNotificationsReadApi = async (): Promise<void> => {
  await api.patch("/api/flight-status/notifications/read-all");
};

export const clearNotificationsApi = async (): Promise<void> => {
  await api.delete("/api/flight-status/notifications");
};

// Admin-protected simulator actions
export const advanceFlightSimulator = async (flightNumber: string): Promise<FlightStatusDto> => {
  const res = await api.post<FlightStatusDto>(
    `/api/flight-status/simulator/${encodeURIComponent(flightNumber)}/advance`
  );
  return res.data;
};

export const triggerFlightScenarioSimulator = async (
  flightNumber: string,
  payload: {
    status: FlightStatusEnum;
    delayMinutes?: number;
    reason?: string;
    etaOffsetMinutes?: number;
  }
): Promise<FlightStatusDto> => {
  const res = await api.post<FlightStatusDto>(
    `/api/flight-status/simulator/${encodeURIComponent(flightNumber)}/scenario`,
    payload
  );
  return res.data;
};

export const resetDemoSimulator = async (): Promise<FlightStatusDto[]> => {
  const res = await api.post<FlightStatusDto[]>("/api/flight-status/simulator/reset");
  return res.data;
};
