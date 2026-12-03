import api from "./api";
import {
  HolidayDto,
  PriceBreakdownDto,
  PriceFreezeDto,
  PriceHistoryResponseDto,
  PricingRuleDto,
} from "@/types";

export const fetchPriceBreakdown = async (
  flightId: number,
  cabinClass: string = "ECONOMY"
): Promise<PriceBreakdownDto> => {
  const res = await api.get<PriceBreakdownDto>(`/api/pricing/flight/${flightId}/breakdown`, {
    params: { cabinClass },
  });
  return res.data;
};

export const fetchPriceHistory = async (
  flightId: number,
  days: number = 14,
  cabinClass: string = "ECONOMY"
): Promise<PriceHistoryResponseDto> => {
  const res = await api.get<PriceHistoryResponseDto>(`/api/pricing/flight/${flightId}/history`, {
    params: { days, cabinClass },
  });
  return res.data;
};

export const freezeFlightPrice = async (
  flightId: number,
  cabinClass: string = "ECONOMY"
): Promise<PriceFreezeDto> => {
  const res = await api.post<PriceFreezeDto>(`/api/pricing/freeze/${flightId}`, null, {
    params: { cabinClass },
  });
  return res.data;
};

export const fetchActiveFlightFreeze = async (
  flightId: number,
  cabinClass: string = "ECONOMY"
): Promise<PriceFreezeDto | null> => {
  const res = await api.get<PriceFreezeDto>(`/api/pricing/freeze/flight/${flightId}`, {
    params: { cabinClass },
  });
  return res.status === 204 ? null : res.data;
};

export const releaseFlightFreeze = async (lockCode: string): Promise<void> => {
  await api.delete(`/api/pricing/freeze/${encodeURIComponent(lockCode)}`);
};

// Admin Pricing APIs
export const fetchAdminPricingRules = async (): Promise<PricingRuleDto> => {
  const res = await api.get<PricingRuleDto>("/api/admin/pricing/rules");
  return res.data;
};

export const updateAdminPricingRules = async (
  payload: Partial<PricingRuleDto>
): Promise<PricingRuleDto> => {
  const res = await api.put<PricingRuleDto>("/api/admin/pricing/rules", payload);
  return res.data;
};

export const resetAdminPricingRules = async (): Promise<PricingRuleDto> => {
  const res = await api.post<PricingRuleDto>("/api/admin/pricing/reset");
  return res.data;
};

export const fetchAdminHolidays = async (): Promise<HolidayDto[]> => {
  const res = await api.get<HolidayDto[]>("/api/admin/pricing/holidays");
  return res.data;
};

export const createAdminHoliday = async (payload: {
  holidayName: string;
  startDate: string;
  endDate: string;
  multiplier: number;
}): Promise<HolidayDto> => {
  const res = await api.post<HolidayDto>("/api/admin/pricing/holidays", payload);
  return res.data;
};

export const deleteAdminHoliday = async (id: number): Promise<void> => {
  await api.delete(`/api/admin/pricing/holidays/${id}`);
};

export const fetchAdminFlightPriceHistory = async (
  flightId: number,
  days: number = 30
): Promise<PriceHistoryResponseDto> => {
  const res = await api.get<PriceHistoryResponseDto>(`/api/admin/pricing/history/${flightId}`, {
    params: { days },
  });
  return res.data;
};
