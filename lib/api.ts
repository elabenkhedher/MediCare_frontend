import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios"

declare module 'axios' {
  export interface AxiosRequestConfig {
    skipRedirect?: boolean;
  }
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://192.168.1.7:8000"

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

// Add request interceptor
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean; skipRedirect?: boolean }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const response = await axios.post(`${API_BASE_URL}/api/auth/refresh/`, {
          refresh: localStorage.getItem('refresh_token')
        })

        if (response.status === 200) {
          const newAccess = response.data.access
          localStorage.setItem('access_token', newAccess)
          api.defaults.headers.common['Authorization'] = `Bearer ${newAccess}`
          return api(originalRequest)
        }
      } catch (refreshError) {
        if (typeof window !== "undefined" && !originalRequest.skipRedirect) {
          window.location.href = "/auth/login"
        }
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  },
)

export default api
