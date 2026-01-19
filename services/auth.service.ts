import api from "@/lib/api"
import type { AuthResponse, User } from "@/types"

export const authService = {
  async login(email: string, password: string, otp_token?: string): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/api/auth/login/", {
      username: email,
      password,
      otp_token, // Send if available
    })
    return response.data
  },

  async getCurrentUser(): Promise<User> {
    const response = await api.get<User>("/api/auth/me/", { skipRedirect: true })
    return response.data
  },

  async logout() {
    // For JWT, logout is client-side
    return
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    const response = await api.patch<User>("/api/auth/me/", data)
    return response.data
  },
}
