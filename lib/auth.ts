// lib/auth.ts
import axios from "axios"
import Cookies from "js-cookie"
import { jwtDecode } from 'jwt-decode';

/* =========================
   CONFIG
========================= */

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"

// Axios instance
const api = axios.create({
  baseURL: API_URL,
})

/* =========================
   TYPES
========================= */

export interface AuthResponse {
  access: string
  refresh: string
  otp_required?: boolean
}

export type UserRole =
  | "doctor"
  | "medecin"
  | "admin"
  | "secretary"
  | "patient"

export interface User {
  id: number
  username: string
  role: UserRole
}

/* =========================
   ROLE MAPPING (CENTRAL)
========================= */

export const roleToRoute: Record<UserRole, string> = {
  doctor: "doctor",
  medecin: "doctor", // 🔥 mapping critique
  admin: "admin",
  secretary: "secretary",
  patient: "patient",
}

/* =========================
   AUTH FUNCTIONS
========================= */

// LOGIN (JWT only)
export async function login(
  username: string,
  password: string,
  otpToken?: string
): Promise<AuthResponse> {
  try {
    const res = await api.post<AuthResponse>("/api/accounts/login/", {
      username,
      password,
      otp_token: otpToken,
    })

    Cookies.set("access_token", res.data.access, { sameSite: "lax" })
    Cookies.set("refresh_token", res.data.refresh, { sameSite: "lax" })

    return res.data
  } catch (error: any) {
    console.error("Login error:", error.response?.data || error.message)
    if (error.response?.data?.detail) {
      throw new Error(error.response.data.detail)
    } else if (error.response?.data) {
      // Handle Django validation errors
      const errors = []
      for (const key in error.response.data) {
        if (Array.isArray(error.response.data[key])) {
          errors.push(...error.response.data[key])
        } else {
          errors.push(error.response.data[key])
        }
      }
      throw new Error(errors.join(' '))
    }
    throw new Error("Failed to login. Please check your credentials.")
  }
}

// SIGNUP
export async function signup(
  username: string,
  password: string,
  password2: string,
  role: UserRole
) {
  await api.post("/api/accounts/signup/", {
    username,
    password,
    password2,
    role,
  })
}

// GET CURRENT USER (/me)
export async function getCurrentUserFromAPI(): Promise<User> {
  const token = getToken()
  if (!token) {
    console.error("No access token found. Attempting to refresh token...")
    try {
      await refreshToken()
      const newToken = getToken()
      if (!newToken) throw new Error("No access token after refresh")
      return getCurrentUserFromAPI()
    } catch (error) {
      console.error("Failed to refresh token:", error)
      throw new Error("No access token")
    }
  }

  const res = await api.get<User>("/api/accounts/me/", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return res.data
}

// Authenticate user and return user object
export async function authenticate(username: string, password: string): Promise<User | null> {
  try {
    const res = await login(username, password);
    const token = getToken();
    if (!token) return null;

    const decodedToken: any = jwtDecode(token);
    const user: User = {
      id: decodedToken.user_id,
      username: decodedToken.username,
      role: decodedToken.role,
    };
    return user;
  } catch (error) {
    console.error("Authentication failed:", error);
    return null;
  }
}

// Set current user in local storage
export function setCurrentUser(user: User) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('currentUser', JSON.stringify(user));
  }
}

// Get current user from local storage
export function getCurrentUser(): User | null {
  if (typeof window !== 'undefined') {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  }
  return null;
}

// REFRESH TOKEN
export async function refreshToken(): Promise<AuthResponse> {
  const refresh = Cookies.get("refresh_token")
  if (!refresh) throw new Error("No refresh token")

  const res = await api.post<AuthResponse>("/api/accounts/refresh/", {
    refresh,
  })

  Cookies.set("access_token", res.data.access, { sameSite: "lax" })
  Cookies.set("refresh_token", res.data.refresh, { sameSite: "lax" })

  return res.data
}

// GET ACCESS TOKEN
export function getToken() {
  const token = Cookies.get("access_token")
  console.log("Token retrieved:", token)
  return token
}

// LOGOUT
export function logout() {
  Cookies.remove("access_token")
  Cookies.remove("refresh_token")
}

// HELPER: redirect path by role
export function getDashboardPath(role: UserRole): string {
  const route = roleToRoute[role]
  if (!route) throw new Error("Unknown role: " + role)
  return `/dashboard/${route}`
}
