import api from "./api";
import { AuthResponse, UserDto } from "@/types";

export const registerUser = async (
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> => {
  const res = await api.post<AuthResponse>("/api/auth/register", { name, email, password });
  return res.data;
};

export const loginUser = async (email: string, password: string): Promise<AuthResponse> => {
  const res = await api.post<AuthResponse>("/api/auth/login", { email, password });
  return res.data;
};

export const fetchCurrentUser = async (): Promise<UserDto> => {
  const res = await api.get<UserDto>("/api/auth/me");
  return res.data;
};

export const logoutUser = async (): Promise<void> => {
  await api.post("/api/auth/logout");
};
