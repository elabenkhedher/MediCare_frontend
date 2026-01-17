"use client"

import { useCallback, useEffect, useState } from "react"
import { authService } from "@/services/auth.service"
import type { User } from "@/types"
import { useRouter } from "next/navigation"
import { useAuth as useAuthContext } from "@/context/AuthContext"

export const useAuth = () => {
  const { user: contextUser, loading: contextLoading, logout: contextLogout, refreshUser } = useAuthContext()
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const checkAuth = useCallback(async () => {
    try {
      await refreshUser()
      setError(null)
    } catch (err) {
      setError("Failed to fetch user data")
      router.push("/auth/login")
    }
  }, [router, refreshUser])

  const logout = useCallback(async () => {
    try {
      await contextLogout()
      router.push("/auth/login")
    } catch (err) {
      setError("Failed to logout")
    }
  }, [router, contextLogout])

  useEffect(() => {
    if (!contextLoading && !contextUser) {
      router.push("/auth/login")
    }
  }, [contextLoading, contextUser, router])

  return { user: contextUser, loading: contextLoading, error, checkAuth, logout }
}
