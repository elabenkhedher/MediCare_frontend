"use client"

import { useEffect, useState, use } from "react"
import { useRouter } from "next/navigation"
import { prescriptionService } from "@/services/prescription.service"
import type { Prescription } from "@/types"
import { PrescriptionActions } from "@/components/prescriptions/PrescriptionActions"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Loader2, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

export default function PrescriptionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { user } = useCurrentUser()
  const router = useRouter()
  const { id } = use(params)
  const [prescription, setPrescription] = useState<Prescription | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPrescription = async () => {
      try {
        setLoading(true)
        const data = await prescriptionService.getPrescription(id)
        setPrescription(data)
      } catch {
        setError("Failed to load prescription")
      } finally {
        setLoading(false)
      }
    }

    fetchPrescription()
  }, [id])

  if (loading) {
    return (
      <div className="space-y-10 pb-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 animate-in">
          <div className="flex items-center gap-4">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-10 w-[250px]" />
              <Skeleton className="h-4 w-[200px]" />
            </div>
          </div>
        </div>
        <div className="glass border-none shadow-2xl p-8 rounded-[2.5rem] space-y-8">
          <div className="flex justify-end gap-4">
            <Skeleton className="h-12 w-32 rounded-2xl" />
            <Skeleton className="h-12 w-32 rounded-2xl" />
            <Skeleton className="h-12 w-32 rounded-2xl" />
          </div>
          <div className="flex justify-center py-20">
            <Skeleton className="h-[600px] w-full max-w-[800px] rounded-3xl" />
          </div>
        </div>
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

  const getDashboardPath = () => {
    switch (user?.role) {
      case 'doctor':
        return '/dashboard/doctor'
      case 'patient':
        return '/dashboard/patient'
      case 'secretary':
        return '/dashboard/secretary'
      case 'admin':
        return '/dashboard/admin'
      default:
        return '/dashboard'
    }
  }

  return (
    <div className="space-y-10 pb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 animate-in">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push(getDashboardPath())}
            className="h-10 w-10 rounded-xl hover:bg-primary/10 hover:text-primary transition-all"
            title="Retour au tableau de bord"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
              Ordonnance <span className="text-primary">{prescription.patient_name || "Patient"}</span>
            </h1>
            <p className="text-muted-foreground font-medium italic mt-2">
              Détails de la prescription médicale
            </p>
          </div>
        </div>
      </div>

      <div className="glass border-none shadow-2xl animate-in delay-200 overflow-hidden rounded-[2.5rem]">
        <div className="p-8 pt-4 overflow-y-auto max-h-[calc(90vh-120px)]">
          <PrescriptionActions
            prescription={prescription}
            doctor={user}
            patientName={prescription.patient_name || "Patient"}
            onEdit={user?.role?.toLowerCase() === 'doctor' ? () => router.push(`/dashboard/prescriptions?edit=${prescription.id}`) : undefined}
            onUpdate={(updated) => {
              setPrescription(updated)
            }}
          />
        </div>
      </div>
    </div>
  )
}