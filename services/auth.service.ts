import api from "@/lib/api"
import type { AuthResponse, User } from "@/types"

/**
 * authService
 * Manages user authentication, profile updates, and password resets.
 */
export const authService = {
  /**
   * Logs in a user using email and password.
   * Supports optional OTP token for two-factor authentication.
   */
  async login(email: string, password: string, otp_token?: string): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/api/auth/login/", {
      username: email,
      password,
      otp_token, // Send if available
    })
    return response.data
  },

  /**
   * Retrieves the currently authenticated user's profile.
   */
  async getCurrentUser(): Promise<User> {
    const response = await api.get<User>("/api/auth/me/", { skipRedirect: true })
    return response.data
  },

  /**
   * Logs out the user.
   * Note: For JWT-based auth, logout is primarily handled on the client side.
   */
  async logout() {
    // For JWT, logout is client-side
    return
  },

  /**
   * Updates the current user's profile information.
   */
  async updateProfile(data: Partial<User>): Promise<User> {
    const response = await api.patch<User>("/api/auth/me/", data)
    return response.data
  },

  /**
   * Retrieves a list of users, optionally filtered by role.
   */
  async getUsers(role?: string): Promise<User[]> {
    const params = role ? { role } : {};
    const response = await api.get<User[]>("/api/auth/users/", { params });
    // Handle potential pagination if the API returns { count, results }
    const data = response.data as any;
    return Array.isArray(data) ? data : data.results || [];
  },

  /**
   * Requests a password reset for the given email.
   */
  async requestPasswordReset(email: string): Promise<{ message: string }> {
    const response = await api.post("/api/auth/password-reset/", { email })
    return response.data
  },

  /**
   * Confirms a password reset using the token and UID.
   */
  async confirmPasswordReset(uid: string, token: string, password: string): Promise<{ message: string }> {
    const response = await api.post("/api/auth/password-reset-confirm/", { uid, token, password })
    return response.data
  },
}
