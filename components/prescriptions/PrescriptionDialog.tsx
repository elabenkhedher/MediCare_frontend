"use client"

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { PrescriptionForm } from "./PrescriptionForm"

interface PrescriptionDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    doctorId: string
    patientId?: string
    consultationId?: string
    onSuccess?: () => void
}

export function PrescriptionDialog({
    open,
    onOpenChange,
    doctorId,
    patientId,
    consultationId,
    onSuccess
}: PrescriptionDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Nouvelle Ordonnance</DialogTitle>
                    <DialogDescription>
                        Sélectionnez un patient et les médicaments prescrits.
                    </DialogDescription>
                </DialogHeader>
                <PrescriptionForm
                    doctorId={doctorId}
                    patientId={patientId}
                    consultationId={consultationId}
                    onSuccess={() => {
                        onSuccess?.()
                        onOpenChange(false)
                    }}
                />
            </DialogContent>
        </Dialog>
    )
}
