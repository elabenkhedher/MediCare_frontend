import type React from "react"

import { ProtectedRoute } from "@/components/layout/ProtectedRoute"

export const metadata = {
  title: "Admin Dashboard - MediCareHub",
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ProtectedRoute requiredRoles={["admin"]}>
      {children}
    </ProtectedRoute>
  )
}