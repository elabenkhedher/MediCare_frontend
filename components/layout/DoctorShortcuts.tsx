"use client"

import { useEffect, useState } from "react"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { ConsultationDialog } from "@/components/consultations/ConsultationDialog"
import { PrescriptionDialog } from "@/components/prescriptions/PrescriptionDialog"

export function DoctorShortcuts() {
    const { user, hasRole } = useCurrentUser()
    const [openConsultation, setOpenConsultation] = useState(false)
    const [openPrescription, setOpenPrescription] = useState(false)

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Only active if user is a doctor
            if (!user || !hasRole(["doctor"])) return

            // Ignore if user is typing in an input, textarea, etc.
            if (
                document.activeElement?.tagName === "INPUT" ||
                document.activeElement?.tagName === "TEXTAREA" ||
                (document.activeElement as HTMLElement)?.isContentEditable
            ) {
                return
            }

            if (e.key.toLowerCase() === "c") {
                e.preventDefault()
                setOpenConsultation(true)
            } else if (e.key.toLowerCase() === "o") {
                e.preventDefault()
                setOpenPrescription(true)
            }
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [user, hasRole])

    if (!user || !hasRole(["doctor"])) return null

    return (
        <>
            <ConsultationDialog
                open={openConsultation}
                onOpenChange={setOpenConsultation}
                doctorId={user.id}
            />
            <PrescriptionDialog
                open={openPrescription}
                onOpenChange={setOpenPrescription}
                doctorId={user.id}
            />
        </>
    )
}
