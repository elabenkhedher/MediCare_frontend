import type React from "react"

import { ProtectedRoute } from "@/components/layout/ProtectedRoute"

export const metadata = {
  title: "Doctor Dashboard - MediCareHub",
}

export default function DoctorDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ProtectedRoute requiredRoles={["doctor"]}>
      {children}
    </ProtectedRoute>
  )
}