"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { prescriptionService } from "@/services/prescription.service"
import type { Prescription } from "@/types"
import { PrescriptionActions } from "@/components/prescriptions/PrescriptionActions"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Loader2 } from "lucide-react"

export default function PrescriptionDetailPage({ params }: { params: { id: string } }) {
  const { user } = useCurrentUser()
  const router = useRouter()
  const [prescription, setPrescription] = useState<Prescription | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPrescription = async () => {
      try {
        setLoading(true)
        const data = await prescriptionService.getPrescriptionById(params.id)
        setPrescription(data)
      } catch {
        setError("Failed to load prescription")
      } finally {
        setLoading(false)
      }
    }

    fetchPrescription()
  }, [params.id])

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary/30" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-8 text-center text-destructive">
        {error}
      </div>
    )
  }

  if (!prescription) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Prescription not found
      </div>
    )
  }

  return (
    <div className="space-y-10 pb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 animate-in">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
            Ordonnance <span className="text-primary">#{prescription.id}</span>
          </h1>
          <p className="text-muted-foreground font-medium italic mt-2">
            Détails de la prescription médicale
          </p>
        </div>
      </div>

      <div className="glass border-none shadow-2xl animate-in delay-200 overflow-hidden rounded-[2.5rem]">
        <div className="p-8 pt-4 overflow-y-auto max-h-[calc(90vh-120px)]">
          <PrescriptionActions
            prescription={prescription}
            doctor={user}
            patientName={prescription.patient_name || "Patient"}
            onEdit={() => {
              router.push(`/dashboard/prescriptions?edit=${prescription.id}`)
            }}
            onUpdate={(updated) => {
              setPrescription(updated)
            }}
          />
        </div>
      </div>
    </div>
  )
}