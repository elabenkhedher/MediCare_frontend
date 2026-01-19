"use client"

import { useAuth } from "./useAuth"

export const useCurrentUser = () => {
  const { user, loading, error, logout, checkAuth } = useAuth()

  const hasRole = (role: string | string[]) => {
    if (!user) return false
    if (Array.isArray(role)) {
      return role.includes(user.role)
    }
    return user.role === role
  }

  return { user, loading, error, hasRole, logout, refreshUser: checkAuth }
}
