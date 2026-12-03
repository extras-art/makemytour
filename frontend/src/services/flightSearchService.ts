import api from "./api";
import { AirportOption, FlightSearchResultDto } from "@/types";

export interface FlightSearchParams {
  origin?: string;
  destination?: string;
  departureDate?: string;
  passengers?: number;
  cabinClass?: string;
  sortBy?: "price" | "departure" | "duration";
  sortDir?: "asc" | "desc";
}

export const searchFlightInventory = async (
  params: FlightSearchParams
): Promise<FlightSearchResultDto[]> => {
  const res = await api.get<FlightSearchResultDto[]>("/api/flights/search", { params });
  return res.data;
};

export const fetchAvailableAirports = async (): Promise<AirportOption[]> => {
  const res = await api.get<AirportOption[]>("/api/flights/airports");
  return res.data;
};
