import api from "./api";
import { RecommendationsResponseDto } from "@/types";

export async function fetchGeneralRecommendations(): Promise<RecommendationsResponseDto> {
  const res = await api.get<RecommendationsResponseDto>("/api/recommendations");
  return res.data;
}
