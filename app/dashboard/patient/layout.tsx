import type React from "react"

import { ProtectedRoute } from "@/components/layout/ProtectedRoute"

export const metadata = {
  title: "Patient Dashboard - MediCareHub",
}

export default function PatientDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ProtectedRoute requiredRoles={["patient"]}>
      {children}
    </ProtectedRoute>
  )
}