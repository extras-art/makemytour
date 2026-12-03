import api from "./api";
import {
  SeatDto,
  SeatMapResponseDto,
  SeatSelectionValidationDto,
} from "@/types";

export async function fetchFlightSeatMap(
  flightId: number
): Promise<SeatMapResponseDto> {
  const res = await api.get<SeatMapResponseDto>(`/api/seats/flight/${flightId}`);
  return res.data;
}

export async function holdFlightSeat(
  flightId: number,
  seatId: number
): Promise<SeatDto> {
  const res = await api.post<SeatDto>(`/api/seats/flight/${flightId}/hold`, {
    seatId,
  });
  return res.data;
}

export async function releaseFlightSeat(
  flightId: number,
  seatId: number
): Promise<void> {
  await api.delete(`/api/seats/flight/${flightId}/hold/${seatId}`);
}

export async function validateFlightSeats(
  flightId: number,
  seatIds: number[]
): Promise<SeatSelectionValidationDto> {
  const res = await api.post<SeatSelectionValidationDto>(
    `/api/seats/flight/${flightId}/validate`,
    { seatIds }
  );
  return res.data;
}

export async function fetchSeatPreference(): Promise<{
  preferredPosition: string;
}> {
  const res = await api.get<{ preferredPosition: string }>(
    "/api/seats/preferences"
  );
  return res.data;
}

export async function saveSeatPreference(
  preferredPosition: string
): Promise<{ preferredPosition: string }> {
  const res = await api.put<{ preferredPosition: string }>(
    "/api/seats/preferences",
    { preferredPosition }
  );
  return res.data;
}
