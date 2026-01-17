"use client"

import { useCurrentUser } from "@/hooks/useCurrentUser"
import type { ReactNode } from "react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Loader } from "lucide-react"

interface ProtectedRouteProps {
  children: ReactNode
  requiredRoles?: string[]
}

export function ProtectedRoute({ children, requiredRoles }: ProtectedRouteProps) {
  const { user, loading, hasRole, error } = useCurrentUser()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (!loading && user && requiredRoles && !hasRole(requiredRoles)) {
      router.push("/dashboard")
    }
  }, [user, loading, hasRole, requiredRoles, router])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center text-destructive">
          <p>{error}</p>
        </div>
      </div>
    )
  }

  if (!user || (requiredRoles && !hasRole(requiredRoles))) {
    return null
  }

  return <>{children}</>
}
