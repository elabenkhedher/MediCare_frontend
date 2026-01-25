"use client"

import { useEffect, useState } from "react"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { patientService } from "@/services/patient.service"
import { PatientProfile } from "@/components/profile/PatientProfile"
import { StaffProfile } from "@/components/profile/StaffProfile"
import { Patient } from "@/types"
import { Loader2 } from "lucide-react"

export default function ProfilePage() {
    const { user, loading: authLoading } = useCurrentUser()
    const [patientData, setPatientData] = useState<Patient | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchPatientData = async () => {
        if (!user || user.role !== "patient") {
            setLoading(false)
            return
        }

        try {
            setLoading(true)
            const data = await patientService.getMyProfile()
            setPatientData(data)
        } catch (err) {
            console.error("Failed to fetch patient profile:", err)
            setError("Impossible de charger les données du profil patient")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (!authLoading) {
            fetchPatientData()
        }
    }, [user, authLoading])

    if (authLoading || loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="ml-2 text-muted-foreground">Chargement...</span>
            </div>
        )
    }

    if (error) {
        return (
            <div className="flex h-[60vh] items-center justify-center text-destructive">
                Erreur: {error}
            </div>
        )
    }

    if (!user) return null

    return (
        <div className="space-y-10 pb-16">
            <div className="animate-in">
                <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
                    Mon <span className="text-primary">Profil</span>
                </h1>
                <p className="text-muted-foreground font-medium italic mt-2">
                    Gérez vos informations personnelles et vos préférences de compte.
                </p>
            </div>

            <div className="animate-in delay-200">
                {user.role === "patient" && patientData ? (
                    <PatientProfile
                        patient={patientData}
                        user={user}
                        onRefresh={fetchPatientData}
                    />
                ) : (
                    <StaffProfile
                        user={user}
                        onRefresh={() => window.location.reload()}
                    />
                )}
            </div>
        </div>
    )
}
