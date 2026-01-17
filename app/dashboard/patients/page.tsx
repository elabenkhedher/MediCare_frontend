"use client"

import { PatientTable } from "@/components/patients/PatientTable"
import { ProtectedRoute } from "@/components/layout/ProtectedRoute"

export default function PatientsPage() {
  return (
    <ProtectedRoute requiredRoles={["doctor", "secretary"]}>
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Patients</h1>
        <PatientTable />
      </div>
    </ProtectedRoute>
  )
}
