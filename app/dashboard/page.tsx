"use client"

import { useCurrentUser } from "@/hooks/useCurrentUser"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function DashboardPage() {
  const { user } = useCurrentUser()
  const router = useRouter()

  useEffect(() => {
    if (user) {
      switch (user.role) {
        case "doctor":
          router.replace("/dashboard/doctor")
          break
        case "secretary":
          router.replace("/dashboard/secretary")
          break
        case "patient":
          router.replace("/dashboard/patient")
          break
        case "admin":
          router.replace("/dashboard/admin")
          break
        default:
          router.replace("/dashboard/patient")
          break
      }
    }
  }, [user, router])

  // Show loading or nothing while redirecting
  return null
}
