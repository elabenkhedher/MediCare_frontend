"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { fetchPatientData, HealthSummaryData } from "@/lib/health-summary"

interface PatientData {
  id: number
  first_name: string
  last_name: string
  date_of_birth: string
  blood_type: string
  gender: string
  address: string
  phone_number: string
  email: string
}

interface Appointment {
  id: string
  date: string
  start_time: string
  status: "confirmed" | "pending" | "completed"
  doctor_name: string
  specialty: string
}

interface MedicalRecord {
  id: string
  date: string
  type: string
  notes: string
  doctor: string
}

export function HealthSummaryCard({ patientId }: { patientId: number }) {
  const [healthData, setHealthData] = useState<HealthSummaryData>({
    patientData: null,
    appointments: [],
    medicalRecords: []
  })
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const calculateAge = (dateOfBirth: string): number => {
    const birthDate = new Date(dateOfBirth)
    const today = new Date()
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--
    return age
  }

  const loadPatientData = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchPatientData(patientId)
      setHealthData(data)
      // If no patient data but we have an ID, try to fetch basic info
      if (!data.patientData && patientId) {
        const patientRes = await fetch(`/api/patients/${patientId}/`)
        if (patientRes.ok) {
          const patientData = await patientRes.json()
          setHealthData(prev => ({ ...prev, patientData }))
        }
      }
    } catch (err) {
      console.error("Error fetching patient data:", err)
      setError("Failed to fetch patient data")
    } finally {
      setLoading(false)
    }
  }

  // Function to refresh data when needed
  const refreshData = async () => {
    await loadPatientData()
  }

  useEffect(() => {
    loadPatientData()
  }, [patientId])

  const { patientData, appointments, medicalRecords } = healthData
  const nextConfirmedAppointment = appointments.find((apt: Appointment) => apt.status === "confirmed")
  const lastMedicalRecord = medicalRecords.length > 0
    ? medicalRecords.reduce((latest: MedicalRecord, record: MedicalRecord) =>
        new Date(record.date) > new Date(latest.date) ? record : latest
      )
    : null

  if (loading) {
    return (
      <Card className="cyber-border p-6 bg-gradient-to-r from-primary/10 to-accent/10">
        <h2 className="text-xl font-bold mb-4">Health Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-muted-foreground text-sm">Age</p>
            <Skeleton className="h-6 w-20" />
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Blood Type</p>
            <Skeleton className="h-6 w-20" />
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Last Checkup</p>
            <Skeleton className="h-6 w-32" />
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Next Appointment</p>
            <Skeleton className="h-6 w-32" />
          </div>
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="cyber-border p-6 bg-gradient-to-r from-primary/10 to-accent/10">
        <h2 className="text-xl font-bold mb-4">Health Summary</h2>
        <div className="text-red-500">Error: {error}</div>
      </Card>
    )
  }

  return (
    <Card className="cyber-border p-6 bg-gradient-to-r from-primary/10 to-accent/10">
      <h2 className="text-xl font-bold mb-4">Health Summary</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p className="text-muted-foreground text-sm">Age</p>
          <p className="text-2xl font-bold text-foreground">
            {patientData?.date_of_birth ? calculateAge(patientData.date_of_birth) + " years" : "N/A"}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground text-sm">Blood Type</p>
          <p className="text-2xl font-bold text-foreground">
            {patientData?.blood_type || "N/A"}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground text-sm">Last Checkup</p>
          <p className="text-2xl font-bold text-foreground">
            {lastMedicalRecord ? new Date(lastMedicalRecord.date).toLocaleDateString() : "N/A"}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground text-sm">Next Appointment</p>
          <p className="text-2xl font-bold text-foreground">
            {nextConfirmedAppointment 
              ? `${new Date(nextConfirmedAppointment.date).toLocaleDateString()} at ${nextConfirmedAppointment.start_time}`
              : "N/A"}
          </p>
        </div>
      </div>
    </Card>
  )
}

// Helper functions for API calls
export async function getAppointmentsForPatient(patientId: number): Promise<Appointment[]> {
  try {
    const response = await fetch(`/api/appointments/?patient_id=${patientId}`)
    if (!response.ok) throw new Error("Failed to fetch appointments")
    const data = await response.json()
    return data.results || data
  } catch (error) {
    console.error("Error fetching appointments:", error)
    return []
  }
}

export async function getMedicalRecordsForPatient(patientId: number): Promise<MedicalRecord[]> {
  try {
    const response = await fetch(`/api/patients/${patientId}/medical-records/`)
    if (!response.ok) throw new Error("Failed to fetch medical records")
    const data = await response.json()
    return data.results || data
  } catch (error) {
    console.error("Error fetching medical records:", error)
    return []
  }
}