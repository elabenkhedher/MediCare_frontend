import type React from "react"

import { ProtectedRoute } from "@/components/layout/ProtectedRoute"

export const metadata = {
  title: "Secretary Dashboard - MediCareHub",
}

export default function SecretaryDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ProtectedRoute requiredRoles={["secretary"]}>
      {children}
    </ProtectedRoute>
  )
}