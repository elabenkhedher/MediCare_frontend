"use client"

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { PrescriptionForm } from "./PrescriptionForm"
import { Prescription } from "@/types"

interface PrescriptionDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    doctorId: string
    patientId?: string
    consultationId?: string
    initialData?: Prescription
    onSuccess?: () => void
}

export function PrescriptionDialog({
    open,
    onOpenChange,
    doctorId,
    patientId,
    consultationId,
    initialData,
    onSuccess
}: PrescriptionDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{initialData ? "Modifier l'Ordonnance" : "Nouvelle Ordonnance"}</DialogTitle>
                    <DialogDescription>
                        {initialData ? "Modifiez les détails de l'ordonnance existante." : "Sélectionnez un patient et les médicaments prescrits."}
                    </DialogDescription>
                </DialogHeader>
                <PrescriptionForm
                    doctorId={doctorId}
                    patientId={patientId}
                    consultationId={consultationId}
                    initialData={initialData}
                    onSuccess={() => {
                        onSuccess?.()
                        onOpenChange(false)
                    }}
                />
            </DialogContent>
        </Dialog>
    )
}
